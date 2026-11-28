"""High-performance analytical aggregation engine using Polars and Parquet."""

import logging
from pathlib import Path

import polars as pl

from citywatch.config import DATA_DIR

logger = logging.getLogger(__name__)

class AggregationEngine:
    """Aggregates normalized 311 events into multi-scale spatiotemporal grids."""

    def __init__(self, data_dir: Path | None = None):
        self.data_dir = data_dir or DATA_DIR
        self.norm_dir = self.data_dir / "normalized"
        self.agg_dir = self.data_dir / "aggregates"
        self.agg_dir.mkdir(parents=True, exist_ok=True)

    def aggregate_from_normalized_parquet(self, normalized_file: Path) -> dict[str, Path]:
        """Reads normalized records and produces aggregated analytical tables."""
        logger.info(f"Aggregating dataset from {normalized_file}")
        
        # Lazy read with Polars
        lf = pl.scan_parquet(str(normalized_file))
        
        results = {}
        
        # 1. Daily Citywide by Category
        city_daily = (
            lf.group_by(["city_id", "calendar_date", "normalized_category"])
            .agg([
                pl.len().alias("observed_count"),
                pl.col("borough").n_unique().alias("borough_count"),
            ])
            .sort(["calendar_date", "normalized_category"])
            .collect()
        )
        out_city_daily = self.agg_dir / "daily_city_category.parquet"
        city_daily.write_parquet(out_city_daily)
        results["daily_city_category"] = out_city_daily

        # 2. Daily Borough by Category
        borough_daily = (
            lf.filter(pl.col("borough").is_not_null())
            .group_by(["city_id", "borough", "calendar_date", "normalized_category"])
            .agg([
                pl.len().alias("observed_count"),
            ])
            .sort(["borough", "calendar_date", "normalized_category"])
            .collect()
        )
        out_borough_daily = self.agg_dir / "daily_borough_category.parquet"
        borough_daily.write_parquet(out_borough_daily)
        results["daily_borough_category"] = out_borough_daily

        # 3. Daily Neighborhood by Category
        nta_daily = (
            lf.filter(pl.col("neighborhood_id").is_not_null())
            .group_by(["city_id", "neighborhood_id", "calendar_date", "normalized_category"])
            .agg([
                pl.len().alias("observed_count"),
            ])
            .sort(["neighborhood_id", "calendar_date", "normalized_category"])
            .collect()
        )
        out_nta_daily = self.agg_dir / "daily_neighborhood_category.parquet"
        nta_daily.write_parquet(out_nta_daily)
        results["daily_neighborhood_category"] = out_nta_daily

        # 4. Daily H3 Cell by Category (Resolution 8 - Primary Analytical Scale)
        h3_res8_daily = (
            lf.filter(pl.col("h3_res8").is_not_null())
            .group_by(["city_id", "h3_res8", "calendar_date", "normalized_category"])
            .agg([
                pl.len().alias("observed_count"),
                pl.first("borough").alias("borough"),
                pl.first("neighborhood_id").alias("neighborhood_id"),
                pl.first("latitude").alias("sample_lat"),
                pl.first("longitude").alias("sample_lon"),
            ])
            .sort(["h3_res8", "calendar_date", "normalized_category"])
            .collect()
        )
        out_h3_8_daily = self.agg_dir / "daily_h3_res8_category.parquet"
        h3_res8_daily.write_parquet(out_h3_8_daily)
        results["daily_h3_res8_category"] = out_h3_8_daily

        # 5. Daily H3 Cell by Category (Resolution 7 - Community Scale)
        h3_res7_daily = (
            lf.filter(pl.col("h3_res7").is_not_null())
            .group_by(["city_id", "h3_res7", "calendar_date", "normalized_category"])
            .agg([
                pl.len().alias("observed_count"),
                pl.first("borough").alias("borough"),
            ])
            .sort(["h3_res7", "calendar_date", "normalized_category"])
            .collect()
        )
        out_h3_7_daily = self.agg_dir / "daily_h3_res7_category.parquet"
        h3_res7_daily.write_parquet(out_h3_7_daily)
        results["daily_h3_res7_category"] = out_h3_7_daily

        # 6. Hourly & Weekday Patterns (for diurnal seasonality signatures)
        hourly_category = (
            lf.group_by(["city_id", "normalized_category", "day_of_week", "hour_of_day"])
            .agg([
                pl.len().alias("observed_count"),
            ])
            .sort(["normalized_category", "day_of_week", "hour_of_day"])
            .collect()
        )
        out_hourly = self.agg_dir / "hourly_weekday_category.parquet"
        hourly_category.write_parquet(out_hourly)
        results["hourly_weekday_category"] = out_hourly

        logger.info(f"Aggregation complete. Output {len(results)} tables.")
        return results
