"""Change-point detection for identifying structural shifts in complaint series."""

from typing import Any

import numpy as np


class ChangePointDetector:
    """Detects structural regime changes in time series using CUSUM and penalised cost."""

    def __init__(self, min_size: int = 7, threshold_multiplier: float = 3.0):
        self.min_size = min_size
        self.threshold_multiplier = threshold_multiplier

    def detect_cusum(
        self,
        series: list[float],
        dates: list[str],
        entity_id: str,
        category_id: str,
    ) -> list[dict[str, Any]]:
        """Applies Cumulative Sum (CUSUM) to detect mean level shifts."""
        n = len(series)
        if n < 2 * self.min_size:
            return []

        y = np.array(series, dtype=float)
        mean_y = np.mean(y)
        std_y = np.std(y, ddof=1)
        if std_y < 1e-4:
            return []

        # Normalized residuals
        res = y - mean_y
        cusum_pos = np.zeros(n)
        cusum_neg = np.zeros(n)
        
        # Allowance parameter k = 0.5 * std, decision threshold h = threshold_multiplier * std
        k = 0.5 * std_y
        h = self.threshold_multiplier * std_y

        change_points = []
        
        for i in range(1, n):
            cusum_pos[i] = max(0.0, cusum_pos[i-1] + res[i] - k)
            cusum_neg[i] = min(0.0, cusum_neg[i-1] + res[i] + k)

            if cusum_pos[i] > h or cusum_neg[i] < -h:
                # Potential change point detected near i
                split_idx = max(self.min_size, i)
                if split_idx >= n - self.min_size:
                    continue

                pre_mean = float(np.mean(y[:split_idx]))
                post_mean = float(np.mean(y[split_idx:]))
                magnitude = round(post_mean - pre_mean, 2)
                
                # Check minimum significant shift
                if abs(magnitude) >= 1.5 * std_y:
                    change_points.append({
                        "entity_id": entity_id,
                        "category_id": category_id,
                        "detection_date": dates[i] if i < len(dates) else dates[-1],
                        "change_point_date": dates[split_idx] if split_idx < len(dates) else dates[-1],
                        "pre_change_mean": round(pre_mean, 2),
                        "post_change_mean": round(post_mean, 2),
                        "magnitude": magnitude,
                        "confidence": round(min(abs(magnitude) / (3.0 * std_y), 1.0), 2),
                        "method": "cusum_regime_shift",
                        "is_active": bool(i >= n - 7),  # detected within recent week
                    })
                    # Reset cusum after detection
                    cusum_pos[i] = 0.0
                    cusum_neg[i] = 0.0

        return change_points
