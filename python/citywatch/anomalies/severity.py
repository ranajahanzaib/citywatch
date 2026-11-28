"""Severity calculation and classification system for urban anomalies."""

from citywatch.models import SeverityMetrics


class SeverityEngine:
    """Computes a transparent, reproducible 0-100 severity score with component attribution."""

    @staticmethod
    def calculate_severity(
        robust_z: float,
        observed: float,
        expected: float,
        persistence_periods: int = 1,
        spatial_cell_count: int = 1,
        acceleration: float = 0.0,
    ) -> SeverityMetrics:
        """Calculates multi-criteria severity score.
        
        Components:
        - Statistical deviation (30%): Robust Z scaled over [0, 6.0]
        - Relative increase (20%): Relative ratio (observed - expected) / max(expected, 1.0)
        - Absolute excess (20%): Raw complaint count excess
        - Persistence (15%): Duration of consecutive elevated periods
        - Spatial extent (10%): Number of coherent neighboring cells affected
        - Recent acceleration (5%): Rate of change in excess
        """
        excess = max(0.0, observed - expected)
        rel_inc = excess / max(expected, 1.0)

        # 1. Statistical deviation component (0 - 30)
        # Cap robust z at 6.0 for score normalization
        z_norm = min(max(robust_z, 0.0) / 5.0, 1.0)
        comp_deviation = 30.0 * z_norm

        # 2. Relative increase component (0 - 20)
        # 100% increase (ratio 1.0) = 10 pts, 300%+ increase = 20 pts
        rel_norm = min(rel_inc / 3.0, 1.0)
        comp_relative = 20.0 * rel_norm

        # 3. Absolute excess component (0 - 20)
        # Excess of 20 complaints = 20 pts
        excess_norm = min(excess / 20.0, 1.0)
        comp_excess = 20.0 * excess_norm

        # 4. Persistence component (0 - 15)
        # 5+ consecutive days = 15 pts
        persist_norm = min(persistence_periods / 5.0, 1.0)
        comp_persistence = 15.0 * persist_norm

        # 5. Spatial extent component (0 - 10)
        # 5+ adjacent cells = 10 pts
        spatial_norm = min(spatial_cell_count / 5.0, 1.0)
        comp_spatial = 10.0 * spatial_norm

        # 6. Acceleration component (0 - 5)
        accel_norm = min(max(acceleration, 0.0) / 5.0, 1.0)
        comp_accel = 5.0 * accel_norm

        total = comp_deviation + comp_relative + comp_excess + comp_persistence + comp_spatial + comp_accel
        total = round(min(max(total, 0.0), 100.0), 1)

        # Severity band assignment
        if total < 25.0:
            band = "normal"
        elif total < 50.0:
            band = "elevated"
        elif total < 70.0:
            band = "moderate"
        elif total < 85.0:
            band = "high"
        else:
            band = "exceptional"

        return SeverityMetrics(
            statistical_deviation=round(comp_deviation, 1),
            relative_increase=round(comp_relative, 1),
            absolute_excess=round(comp_excess, 1),
            persistence=round(comp_persistence, 1),
            spatial_extent=round(comp_spatial, 1),
            recent_acceleration=round(comp_accel, 1),
            total_score=total,
            severity_band=band,
        )
