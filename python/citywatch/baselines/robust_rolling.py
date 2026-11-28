"""Robust rolling baseline engine using historical median and MAD."""

from typing import Any

import numpy as np


class RobustRollingBaseline:
    """Calculates expected counts and prediction bounds using rolling median and MAD.
    
    Guarantees causal evaluation: strictly historical windows excluding the focal observation.
    """

    def __init__(
        self,
        trailing_days: int = 28,
        min_observations: int = 14,
        scale_multiplier: float = 1.4826,
        confidence_z: float = 1.96,
    ):
        self.trailing_days = trailing_days
        self.min_observations = min_observations
        self.scale_multiplier = scale_multiplier
        self.confidence_z = confidence_z

    def fit_predict(self, historical_series: list[float]) -> dict[str, Any]:
        """Given a strictly historical 1D array of counts, returns predictive bounds."""
        arr = np.array(historical_series, dtype=float)
        # Drop NaNs
        valid_arr = arr[~np.isnan(arr)]
        n = len(valid_arr)
        
        if n < self.min_observations:
            mean_val = float(np.mean(valid_arr)) if n > 0 else 0.0
            scale_val = max(float(np.std(valid_arr, ddof=1)) if n > 1 else np.sqrt(max(mean_val, 1.0)), 0.5)
            return {
                "expected": round(mean_val, 2),
                "lower_bound": 0.0,
                "upper_bound": round(max(mean_val * 2.5, 3.0), 2),
                "mad": round(scale_val / self.scale_multiplier, 3),
                "scale": round(scale_val, 3),
                "sample_size": n,
                "data_quality": "insufficient" if n < 5 else "marginal",
                "method": "robust_rolling_sparse_fallback",
            }

        # Rolling median
        median = float(np.median(valid_arr))
        
        # Median Absolute Deviation (MAD)
        abs_deviations = np.abs(valid_arr - median)
        mad = float(np.median(abs_deviations))
        
        # Consistent scale estimate for normal distribution: scale = 1.4826 * MAD
        scale = self.scale_multiplier * mad
        
        # Fallback if MAD is zero (e.g. repeated constant counts or discrete step)
        if scale < 1e-4:
            # Use Interquartile Range (IQR) / 1.349 as robust alternative
            q75, q25 = np.percentile(valid_arr, [75, 25])
            iqr = q75 - q25
            if iqr > 1e-4:
                scale = iqr / 1.349
            else:
                # Sparse series default scale floor
                scale = max(float(np.sqrt(max(median, 0.5))), 0.5)

        lower_bound = max(0.0, median - self.confidence_z * scale)
        upper_bound = median + self.confidence_z * scale

        return {
            "expected": round(median, 2),
            "lower_bound": round(lower_bound, 2),
            "upper_bound": round(upper_bound, 2),
            "mad": round(mad, 3),
            "scale": round(scale, 3),
            "sample_size": n,
            "data_quality": "sufficient",
            "method": "robust_rolling",
        }
