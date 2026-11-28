"""Temporal anomaly detection engine."""

import math
from typing import Any

from citywatch.anomalies.citywide_adjusted import CitywideAdjuster
from citywatch.anomalies.explainer import AnomalyExplainer
from citywatch.anomalies.severity import SeverityEngine
from citywatch.models import AnomalyRecord


class AnomalyDetector:
    """Detects statistically significant and operational urban anomalies."""

    def __init__(
        self,
        robust_z_threshold: float = 2.5,
        min_absolute_excess: float = 3.0,
        min_relative_deviation: float = 0.35,
        sparse_threshold: float = 5.0,
    ):
        self.robust_z_threshold = robust_z_threshold
        self.min_absolute_excess = min_absolute_excess
        self.min_relative_deviation = min_relative_deviation
        self.sparse_threshold = sparse_threshold
        self.citywide_adjuster = CitywideAdjuster()

    def detect(
        self,
        observation_id: str,
        entity_id: str,
        entity_type: str,
        period_start: str,
        period_end: str,
        category_id: str,
        category_name: str,
        entity_name: str,
        observed: float,
        baseline_result: dict[str, Any],
        persistence_periods: int = 1,
        adjacent_cells_count: int = 1,
        acceleration: float = 0.0,
        citywide_observed: float | None = None,
        citywide_expected: float | None = None,
    ) -> AnomalyRecord:
        expected = float(baseline_result.get("expected", 0.0))
        scale = float(baseline_result.get("scale", 0.5))
        upper_bound = float(baseline_result.get("upper_bound", expected + 2 * scale))
        lower_bound = float(baseline_result.get("lower_bound", max(0.0, expected - 2 * scale)))
        sample_size = int(baseline_result.get("sample_size", 0))
        data_quality = baseline_result.get("data_quality", "sufficient")
        baseline_method = baseline_result.get("method", "robust_rolling")

        # Citywide adjustment factor
        citywide_factor = 1.0
        if citywide_observed is not None and citywide_expected is not None:
            citywide_factor = self.citywide_adjuster.compute_adjustment_factor(
                citywide_observed=citywide_observed,
                citywide_expected=citywide_expected,
                focal_observed=observed,
                focal_expected=expected,
            )

        # Calculate robust Z-score: z = (observed - expected) / scale
        if scale > 1e-4:
            robust_z = (observed - expected) / scale
        else:
            robust_z = 0.0

        excess = observed - expected
        rel_dev = (excess / max(expected, 1.0)) if excess > 0 else 0.0

        # Anomaly determination rules:
        # 1. Must exceed upper predictive bound OR exceed robust Z threshold
        # 2. Must meet minimum absolute excess (preventing false alerts on 1 -> 3 jumps)
        # 3. Must meet minimum relative increase
        is_statistically_anomalous = robust_z >= self.robust_z_threshold or observed > upper_bound
        meets_practical_significance = excess >= self.min_absolute_excess and rel_dev >= self.min_relative_deviation
        
        is_anomaly = bool(is_statistically_anomalous and meets_practical_significance)

        # Compute transparent severity index
        severity = SeverityEngine.calculate_severity(
            robust_z=robust_z,
            observed=observed,
            expected=expected,
            persistence_periods=persistence_periods,
            spatial_cell_count=adjacent_cells_count,
            acceleration=acceleration,
        )

        explanation = AnomalyExplainer.explain_anomaly(
            category_name=category_name,
            entity_name=entity_name,
            observed=observed,
            expected=expected,
            robust_z=robust_z,
            severity_score=severity.total_score,
            persistence_periods=persistence_periods,
            adjacent_cells_count=adjacent_cells_count,
            citywide_factor=citywide_factor,
            data_quality=data_quality,
        )

        return AnomalyRecord(
            observation_id=observation_id,
            entity_id=entity_id,
            entity_type=entity_type,
            period_start=period_start,
            period_end=period_end,
            category_id=category_id,
            observed_count=round(observed, 1),
            expected_count=round(expected, 2),
            excess_count=round(excess, 2),
            relative_deviation=round(rel_dev, 3),
            robust_z_score=round(robust_z, 2),
            p_value=round(max(0.0001, 1.0 - 0.5 * (1.0 + math.erf(robust_z / math.sqrt(2)))), 4) if robust_z > 0 else 0.5,
            is_anomaly=is_anomaly,
            severity=severity,
            baseline_method=baseline_method,
            uncertainty_lower=round(lower_bound, 2),
            uncertainty_upper=round(upper_bound, 2),
            sample_size=sample_size,
            data_quality=data_quality,
            explanation=explanation,
        )
