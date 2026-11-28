"""Citywide-adjusted baseline calculation and localized anomaly detection."""

from typing import Any


class CitywideAdjuster:
    """Adjusts local expectations based on broader citywide or borough dynamics.
    
    local_expected = historical_expected * citywide_adjustment_factor
    
    Prevents citywide surges (e.g. citywide freezing weather causing heating complaints)
    from being misclassified as hyper-localized emerging anomalies.
    """

    def __init__(self, damping_factor: float = 0.85, min_citywide_volume: float = 20.0):
        self.damping_factor = damping_factor
        self.min_citywide_volume = min_citywide_volume

    def compute_adjustment_factor(
        self,
        citywide_observed: float,
        citywide_expected: float,
        focal_observed: float = 0.0,
        focal_expected: float = 0.0,
    ) -> float:
        """Computes adjustment factor excluding focal cell to prevent self-influence."""
        adj_observed = max(0.0, citywide_observed - focal_observed)
        adj_expected = max(1.0, citywide_expected - focal_expected)

        if adj_observed < self.min_citywide_volume or adj_expected < self.min_citywide_volume:
            return 1.0  # Insufficient citywide evidence to justify adjustment

        raw_factor = adj_observed / adj_expected
        
        # Apply empirical damping toward 1.0 to avoid over-adjusting
        damped_factor = 1.0 + (raw_factor - 1.0) * self.damping_factor
        # Bounded between [0.25, 4.0] to prevent extreme distortions
        return round(float(min(max(damped_factor, 0.25), 4.0)), 3)

    def adjust_local_expected(
        self,
        local_historical_expected: float,
        adjustment_factor: float,
    ) -> float:
        """Returns the citywide-adjusted local expectation."""
        return round(local_historical_expected * adjustment_factor, 2)

    def detect_adjusted(
        self,
        entity_id: str,
        period_start: str,
        period_end: str,
        category_id: str,
        focal_observed: float,
        focal_historical_expected: float,
        focal_dispersion: float = 1.0,
        citywide_observed: float = 0.0,
        citywide_historical_expected: float = 0.0,
    ) -> dict[str, Any]:
        """Performs localized anomaly detection after adjusting for citywide fluctuations."""
        factor = self.compute_adjustment_factor(
            citywide_observed=citywide_observed,
            citywide_expected=citywide_historical_expected,
            focal_observed=focal_observed,
            focal_expected=focal_historical_expected,
        )
        adjusted_expected = self.adjust_local_expected(focal_historical_expected, factor)
        local_excess = focal_observed - adjusted_expected
        scale = max(focal_dispersion, 1.0)
        local_z = local_excess / scale

        is_anomaly = (local_z >= 2.5) and (local_excess >= 3.0)

        return {
            "entity_id": entity_id,
            "category_id": category_id,
            "period_start": period_start,
            "period_end": period_end,
            "focal_observed": focal_observed,
            "focal_historical_expected": focal_historical_expected,
            "adjustment_factor": factor,
            "adjusted_expected": adjusted_expected,
            "local_excess": local_excess,
            "local_z_score": round(local_z, 2),
            "is_local_anomaly": is_anomaly,
        }

# Alias for backwards and semantic compatibility
CitywideAdjustedDetector = CitywideAdjuster
