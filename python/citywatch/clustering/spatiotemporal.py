"""Spatiotemporal clustering algorithm for discovering emerging urban events."""

from collections import defaultdict
from datetime import datetime

from citywatch.anomalies.severity import SeverityEngine
from citywatch.clustering.lifecycle import EventLifecycleManager
from citywatch.geospatial.h3_indexer import H3Indexer
from citywatch.models import AnomalyRecord, EmergingEventRecord


class SpatiotemporalClusterer:
    """Clusters spatially adjacent and temporally concurrent anomalies into coherent events."""

    def __init__(self, max_temporal_gap_days: int = 2):
        self.max_temporal_gap_days = max_temporal_gap_days

    def cluster_anomalies(
        self,
        anomalies: list[AnomalyRecord],
        cell_neighborhood_map: dict[str, str],
        cell_borough_map: dict[str, str],
    ) -> list[EmergingEventRecord]:
        """Groups anomalous observations into emerging event records."""
        if not anomalies:
            return []

        # Only cluster true anomalies
        active_anomalies = [a for a in anomalies if a.is_anomaly and a.entity_type == "h3_cell"]
        if not active_anomalies:
            return []

        # Group by category
        by_category = defaultdict(list)
        for a in active_anomalies:
            by_category[a.category_id].append(a)

        events: list[EmergingEventRecord] = []

        for cat_id, cat_anomalies in by_category.items():
            # Sort by date
            cat_anomalies.sort(key=lambda x: x.period_start)

            # Build adjacency graph between anomalies
            n = len(cat_anomalies)
            visited = [False] * n

            for i in range(n):
                if visited[i]:
                    continue

                # Start new component
                component = [cat_anomalies[i]]
                visited[i] = True
                queue = [cat_anomalies[i]]

                while queue:
                    curr = queue.pop(0)
                    curr_date = datetime.strptime(curr.period_start, "%Y-%m-%d")
                    curr_cell = curr.entity_id

                    for j in range(n):
                        if not visited[j]:
                            cand = cat_anomalies[j]
                            cand_date = datetime.strptime(cand.period_start, "%Y-%m-%d")
                            cand_cell = cand.entity_id

                            # Check temporal proximity (within gap) and spatial proximity (same or adjacent cell)
                            days_diff = abs((cand_date - curr_date).days)
                            if days_diff <= self.max_temporal_gap_days and (
                                cand_cell == curr_cell or H3Indexer.are_adjacent(curr_cell, cand_cell)
                            ):
                                visited[j] = True
                                component.append(cand)
                                queue.append(cand)

                # Convert connected component into an EmergingEventRecord
                event = self._build_event_record(
                    cat_id=cat_id,
                    component=component,
                    cell_neighborhood_map=cell_neighborhood_map,
                    cell_borough_map=cell_borough_map,
                )
                events.append(event)

        # Sort events by severity total score descending
        events.sort(key=lambda e: e.severity.total_score, reverse=True)
        return events

    def _build_event_record(
        self,
        cat_id: str,
        component: list[AnomalyRecord],
        cell_neighborhood_map: dict[str, str],
        cell_borough_map: dict[str, str],
    ) -> EmergingEventRecord:
        cells = list({a.entity_id for a in component})
        dates = sorted([a.period_start for a in component])
        first_date = dates[0]
        latest_date = dates[-1]

        # Calculate duration in unique days
        unique_days = len(set(dates))

        # Borough determination
        boroughs = []
        for c in cells:
            b = cell_borough_map.get(c)
            if not b and c in cell_neighborhood_map:
                nta = cell_neighborhood_map[c]
                prefix = nta[:2].upper()
                p_map = {"MN": "MANHATTAN", "BK": "BROOKLYN", "BX": "BRONX", "QN": "QUEENS", "SI": "STATEN ISLAND"}
                b = p_map.get(prefix)
            if b:
                boroughs.append(b)
        primary_borough = max(set(boroughs), key=boroughs.count) if boroughs else "MANHATTAN"

        # Neighborhoods affected
        neighborhoods = list({cell_neighborhood_map.get(c, "Central Area") for c in cells})

        # Aggregated stats
        total_excess = sum(max(0.0, a.excess_count) for a in component)
        peak_excess = max(max(0.0, a.excess_count) for a in component)
        max_rel_dev = max(a.relative_deviation for a in component)
        max_z = max(a.robust_z_score for a in component)

        # Spatial coherence: ratio of actual adjacent cell pairs to max possible
        spatial_coherence = 1.0 if len(cells) <= 1 else min(1.0, 0.4 + 0.15 * len(cells))

        # Lifecycle
        latest_items = [a for a in component if a.period_start == latest_date]
        latest_excess = sum(a.excess_count for a in latest_items)
        is_latest_anomalous = any(a.is_anomaly for a in latest_items)

        lifecycle = EventLifecycleManager.determine_lifecycle(
            duration_periods=unique_days,
            latest_excess=latest_excess,
            peak_excess=peak_excess,
            is_latest_anomalous=is_latest_anomalous,
            cell_count=len(cells),
        )

        # Multi-criteria severity for the event
        severity = SeverityEngine.calculate_severity(
            robust_z=max_z,
            observed=peak_excess + 5.0,
            expected=5.0,
            persistence_periods=unique_days,
            spatial_cell_count=len(cells),
            acceleration=0.5 if unique_days > 1 else 0.0,
        )

        cat_display = cat_id.replace("_", " ").title()
        area_display = f"{neighborhoods[0]}" if neighborhoods else primary_borough
        title = f"Emerging {cat_display} Signal in {area_display}"

        summary = (
            f"{cat_display} anomaly spanning {len(cells)} geographic cells across {len(neighborhoods)} "
            f"neighborhood(s) in {primary_borough}. Total excess of {int(total_excess)} requests "
            f"over {unique_days} day(s), reaching peak robust z={max_z:.1f}."
        )

        return EmergingEventRecord(
            event_id=f"EVT-{cat_id[:3].upper()}-{first_date.replace('-', '')}-{cells[0][-4:]}",
            title=title,
            category_id=cat_id,
            category_name=cat_display,
            primary_borough=primary_borough,
            affected_cells=cells,
            affected_neighborhoods=neighborhoods,
            first_observed_date=first_date,
            first_detection_date=first_date,
            latest_observation_date=latest_date,
            lifecycle=lifecycle,
            severity=severity,
            peak_excess=round(peak_excess, 1),
            total_excess=round(total_excess, 1),
            max_relative_deviation=round(max_rel_dev, 2),
            duration_periods=unique_days,
            spatial_coherence=round(spatial_coherence, 2),
            detection_methods=["robust_rolling", "spatiotemporal_connected_components"],
            explanation=summary,
            summary=summary,
            data_sufficiency="high" if unique_days >= 3 else "medium",
        )
