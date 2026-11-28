"""Pipeline runner orchestrating ingestion, normalization, baselines, detection, and clustering."""

import json
import logging
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import polars as pl

from citywatch.aggregation.engine import AggregationEngine
from citywatch.anomalies.detector import AnomalyDetector
from citywatch.baselines.robust_rolling import RobustRollingBaseline
from citywatch.clustering.spatiotemporal import SpatiotemporalClusterer
from citywatch.config import DATA_DIR
from citywatch.geospatial.boundaries import BoundaryManager
from citywatch.geospatial.h3_indexer import H3Indexer
from citywatch.ingestion.fixtures import ingest_demo_dataset
from citywatch.models import AnomalyRecord
from citywatch.normalization.normalizer import DataNormalizer

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("citywatch.pipeline")

class PipelineRunner:
    """End-to-end execution pipeline for CityWatch."""

    def __init__(self, data_dir: Path | None = None, city_id: str = "nyc"):
        self.data_dir = data_dir or DATA_DIR
        self.city_id = city_id
        self.raw_dir = self.data_dir / "raw"
        self.norm_dir = self.data_dir / "normalized"
        self.agg_dir = self.data_dir / "aggregates"
        self.anom_dir = self.data_dir / "anomalies"
        self.events_dir = self.data_dir / "events"
        self.manifest_dir = self.data_dir / "manifests"

        for d in [self.raw_dir, self.norm_dir, self.agg_dir, self.anom_dir, self.events_dir, self.manifest_dir]:
            d.mkdir(parents=True, exist_ok=True)

    def ingest(self, num_records: int = 15000) -> Path:
        """Step 1: Ingest raw records into local Parquet/JSON storage."""
        logger.info(f"--- Ingesting dataset (max records: {num_records})")
        raw_file = ingest_demo_dataset(max_records=num_records, target_dir=self.data_dir)
        logger.info(f"Ingested raw dataset to {raw_file}")
        return raw_file

    def process(self, raw_file: Path | None = None) -> dict[str, Path]:
        """Step 2 & 3: Normalize raw records and generate spatiotemporal aggregates."""
        if not raw_file:
            raw_file = self.raw_dir / "demo_nyc_311.json"
        if not raw_file.exists():
            raise FileNotFoundError(f"Raw dataset {raw_file} not found. Run ingest first.")

        logger.info("--- Step 2: Normalizing & Spatial Indexing")
        with open(raw_file, "r", encoding="utf-8") as f:
            raw_records = json.load(f)

        normalizer = DataNormalizer(self.city_id)
        boundary_mgr = BoundaryManager(self.city_id)
        
        normalized_rows = []
        for raw in raw_records:
            norm = normalizer.normalize_record(raw)
            if not norm:
                continue

            # Assign spatial attributes if coordinates valid
            if norm.has_valid_coords and norm.latitude and norm.longitude:
                h3_dict = H3Indexer.compute_all_resolutions(norm.latitude, norm.longitude)
                norm.h3_res6 = h3_dict["h3_res6"]
                norm.h3_res7 = h3_dict["h3_res7"]
                norm.h3_res8 = h3_dict["h3_res8"]
                norm.h3_res9 = h3_dict["h3_res9"]

                nta_id, _nta_name = boundary_mgr.find_neighborhood(
                    norm.latitude, norm.longitude, fallback_borough=norm.borough
                )
                norm.neighborhood_id = nta_id

            row_dict = norm.model_dump()
            row_dict["quality_flags"] = ",".join(row_dict["quality_flags"])
            normalized_rows.append(row_dict)

        norm_df = pl.DataFrame(normalized_rows)
        norm_file = self.norm_dir / f"{self.city_id}_normalized.parquet"
        norm_df.write_parquet(norm_file)
        logger.info(f"Saved {len(norm_df)} normalized records to {norm_file.name}")

        logger.info("--- Step 3: Generating spatiotemporal aggregates")
        agg_engine = AggregationEngine(self.data_dir)
        agg_tables = agg_engine.aggregate_from_normalized_parquet(norm_file)
        return agg_tables

    def detect(self) -> dict[str, Any]:
        """Step 4 & 5: Baseline calculation, anomaly detection, and emerging event clustering."""
        logger.info("--- Step 4: Fitting baselines & Detecting anomalies")
        h3_8_daily_file = self.agg_dir / "daily_h3_res8_category.parquet"
        if not h3_8_daily_file.exists():
            raise FileNotFoundError(f"Aggregate table {h3_8_daily_file} not found. Run process first.")

        h3_df = pl.read_parquet(h3_8_daily_file)
        detector = AnomalyDetector()
        baseline_engine = RobustRollingBaseline()
        
        # Build cell maps for lookup
        cell_neighborhood_map = {}
        cell_borough_map = {}
        for r in h3_df.select(["h3_res8", "neighborhood_id", "borough"]).unique().iter_rows(named=True):
            c = r["h3_res8"]
            if r["neighborhood_id"]:
                cell_neighborhood_map[c] = r["neighborhood_id"]
            if r["borough"]:
                cell_borough_map[c] = r["borough"]

        anomalies: list[AnomalyRecord] = []
        anomaly_rows = []

        # Group by cell and category to detect temporal anomalies
        for (h3_cell, cat_id), group_df in h3_df.group_by(["h3_res8", "normalized_category"]):
            sorted_group = group_df.sort("calendar_date")
            dates = sorted_group["calendar_date"].to_list()
            counts = sorted_group["observed_count"].to_list()

            for i, (date_val, obs_val) in enumerate(zip(dates, counts)):
                history = counts[:i] if i > 0 else []
                baseline_res = baseline_engine.fit_predict(history)

                # Anomaly detection
                rec = detector.detect(
                    observation_id=f"OBS-{h3_cell[:6]}-{cat_id[:3]}-{date_val.replace('-', '')}",
                    entity_id=h3_cell,
                    entity_type="h3_cell",
                    period_start=date_val,
                    period_end=date_val,
                    category_id=cat_id,
                    category_name=cat_id.replace("_", " ").title(),
                    entity_name=f"Cell {h3_cell[:8]}",
                    observed=obs_val,
                    baseline_result=baseline_res,
                )
                anomalies.append(rec)
                
                # Flat row for Parquet
                anomaly_rows.append({
                    "observation_id": rec.observation_id,
                    "entity_id": rec.entity_id,
                    "entity_type": rec.entity_type,
                    "period_start": rec.period_start,
                    "period_end": rec.period_end,
                    "category_id": rec.category_id,
                    "observed_count": rec.observed_count,
                    "expected_count": rec.expected_count,
                    "excess_count": rec.excess_count,
                    "relative_deviation": rec.relative_deviation,
                    "robust_z_score": rec.robust_z_score,
                    "p_value": rec.p_value,
                    "is_anomaly": rec.is_anomaly,
                    "severity_score": rec.severity.total_score,
                    "severity_band": rec.severity.severity_band,
                    "baseline_method": rec.baseline_method,
                    "uncertainty_lower": rec.uncertainty_lower,
                    "uncertainty_upper": rec.uncertainty_upper,
                    "sample_size": rec.sample_size,
                    "data_quality": rec.data_quality,
                    "explanation": rec.explanation,
                })

        anom_df = pl.DataFrame(anomaly_rows)
        anom_file = self.anom_dir / "h3_res8_anomalies.parquet"
        anom_df.write_parquet(anom_file)
        logger.info(f"Recorded {len(anom_df)} anomaly evaluations ({anom_df.filter(pl.col('is_anomaly') == True).height} anomalous).")

        # Step 5: Spatiotemporal Clustering -> Emerging Events
        logger.info("--- Step 5: Discovering emerging events")
        clusterer = SpatiotemporalClusterer()
        events = clusterer.cluster_anomalies(
            anomalies=anomalies,
            cell_neighborhood_map=cell_neighborhood_map,
            cell_borough_map=cell_borough_map,
        )

        event_rows = []
        for e in events:
            event_rows.append({
                "event_id": e.event_id,
                "title": e.title,
                "category_id": e.category_id,
                "category_name": e.category_name,
                "primary_borough": e.primary_borough,
                "affected_cells": json.dumps(e.affected_cells),
                "affected_neighborhoods": json.dumps(e.affected_neighborhoods),
                "first_observed_date": e.first_observed_date,
                "first_detection_date": e.first_detection_date,
                "latest_observation_date": e.latest_observation_date,
                "lifecycle": e.lifecycle,
                "severity_score": e.severity.total_score,
                "severity_band": e.severity.severity_band,
                "peak_excess": e.peak_excess,
                "total_excess": e.total_excess,
                "max_relative_deviation": e.max_relative_deviation,
                "duration_periods": e.duration_periods,
                "spatial_coherence": e.spatial_coherence,
                "summary": e.summary,
                "explanation": e.explanation,
            })

        events_file = self.events_dir / "emerging_events.parquet"
        if event_rows:
            events_df = pl.DataFrame(event_rows)
        else:
            events_df = pl.DataFrame({
                "event_id": [""], "title": [""], "category_id": [""], "category_name": [""],
                "primary_borough": [""], "affected_cells": ["[]"], "affected_neighborhoods": ["[]"],
                "first_observed_date": [""], "first_detection_date": [""], "latest_observation_date": [""],
                "lifecycle": [""], "severity_score": [0.0], "severity_band": ["normal"],
                "peak_excess": [0.0], "total_excess": [0.0], "max_relative_deviation": [0.0],
                "duration_periods": [0], "spatial_coherence": [0.0], "summary": [""], "explanation": [""]
            }).head(0)
        events_df.write_parquet(events_file)
        logger.info(f"Discovered {len(events)} emerging spatiotemporal events.")

        return {
            "anomalies_evaluated": len(anom_df),
            "anomalies_detected": anom_df.filter(pl.col("is_anomaly") == True).height,
            "emerging_events_count": len(events),
        }

    def publish_snapshot_manifest(self, duration_seconds: float = 0.0) -> dict[str, Any]:
        """Step 6: Publish atomic snapshot metadata manifest."""
        logger.info("--- Step 6: Publishing dataset manifest")
        end_time = datetime.now(UTC)
        
        raw_file = self.raw_dir / "demo_nyc_311.json"
        raw_count = 0
        if raw_file.exists():
            with open(raw_file, "r") as f:
                raw_count = len(json.load(f))
                
        norm_file = self.norm_dir / f"{self.city_id}_normalized.parquet"
        norm_count = pl.read_parquet(norm_file).height if norm_file.exists() else 0

        anom_file = self.anom_dir / "h3_res8_anomalies.parquet"
        anom_df = pl.read_parquet(anom_file) if anom_file.exists() else pl.DataFrame()
        anom_total = anom_df.height
        anom_detected = anom_df.filter(pl.col("is_anomaly") == True).height if anom_total > 0 else 0

        events_file = self.events_dir / "emerging_events.parquet"
        events_count = pl.read_parquet(events_file).height if events_file.exists() else 0

        manifest = {
            "snapshot_id": f"SNAP-{self.city_id.upper()}-{end_time.strftime('%Y%m%d%H%M%S')}",
            "created_at": end_time.isoformat(),
            "city_id": self.city_id,
            "raw_record_count": raw_count,
            "normalized_record_count": norm_count,
            "anomalies_evaluated": anom_total,
            "anomalies_detected": anom_detected,
            "emerging_events_count": events_count,
            "duration_seconds": round(duration_seconds, 2),
            "model_version": "1.0.0",
            "taxonomy_version": "1.0.0",
            "status": "published",
        }
        manifest_file = self.manifest_dir / "latest_snapshot.json"
        with open(manifest_file, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)

        logger.info(f">>> Snapshot manifest published to {manifest_file.name}")
        return manifest

    def run_demo_pipeline(self, num_records: int = 15000) -> dict[str, Any]:
        """Runs the complete end-to-end pipeline."""
        logger.info(">>> Starting CityWatch Demo Pipeline")
        start_time = datetime.now(UTC)

        raw_file = self.ingest(num_records=num_records)
        self.process(raw_file)
        self.detect()
        
        end_time = datetime.now(UTC)
        duration = (end_time - start_time).total_seconds()
        manifest = self.publish_snapshot_manifest(duration_seconds=duration)
        logger.info(f">>> Pipeline execution complete in {manifest['duration_seconds']}s")
        return manifest
