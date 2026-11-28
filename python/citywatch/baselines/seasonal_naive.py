"""Seasonal naive baseline engine accounting for weekday and diurnal cycles."""

from typing import Any

import numpy as np


class SeasonalNaiveBaseline:
    """Estimates expected count using comparable historical periods (e.g. same day-of-week)."""

    def __init__(self, trailing_weeks: int = 4, min_weeks: int = 2):
        self.trailing_weeks = trailing_weeks
        self.min_weeks = min_weeks

    def fit_predict(self, same_weekday_history: list[float]) -> dict[str, Any]:
        """Takes counts from the same weekday in previous trailing weeks (e.g. last 4 Mondays)."""
        arr = np.array(same_weekday_history, dtype=float)
        valid = arr[~np.isnan(arr)]
        n = len(valid)

        if n < self.min_weeks:
            mean_val = float(np.mean(valid)) if n > 0 else 0.0
            return {
                "expected": round(mean_val, 2),
                "lower_bound": 0.0,
                "upper_bound": round(max(mean_val * 2.5, 3.0), 2),
                "sample_size": n,
                "data_quality": "marginal" if n > 0 else "insufficient",
                "method": "seasonal_naive",
            }

        median = float(np.median(valid))
        std = float(np.std(valid, ddof=1)) if n > 1 else max(median * 0.3, 0.5)
        
        lower_bound = max(0.0, median - 1.96 * std)
        upper_bound = median + 1.96 * std

        return {
            "expected": round(median, 2),
            "lower_bound": round(lower_bound, 2),
            "upper_bound": round(upper_bound, 2),
            "sample_size": n,
            "data_quality": "sufficient",
            "method": "seasonal_naive",
        }
