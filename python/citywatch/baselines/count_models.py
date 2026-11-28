"""Count-distribution baseline models (Poisson and Negative Binomial)."""

from typing import Any

import numpy as np
from scipy import stats


class CountDistributionBaseline:
    """Parametric count models with discrete prediction intervals and shrinkage for sparse series."""

    def __init__(self, alpha: float = 0.05, min_samples: int = 14):
        self.alpha = alpha  # 95% predictive interval (0.025 to 0.975)
        self.min_samples = min_samples

    def fit_predict(self, history: list[float], use_negative_binomial: bool = True) -> dict[str, Any]:
        arr = np.array(history, dtype=float)
        valid = arr[~np.isnan(arr)]
        n = len(valid)

        if n < self.min_samples:
            mean_val = float(np.mean(valid)) if n > 0 else 0.0
            return {
                "expected": round(mean_val, 2),
                "lower_bound": 0.0,
                "upper_bound": round(max(mean_val * 2.5, 3.0), 2),
                "sample_size": n,
                "data_quality": "marginal" if n >= 5 else "insufficient",
                "method": "count_sparse_fallback",
            }

        mean = float(np.mean(valid))
        var = float(np.var(valid, ddof=1)) if n > 1 else mean

        # Check for overdispersion (variance > mean)
        if use_negative_binomial and var > mean * 1.15 and mean > 0.1:
            # Method of moments for Negative Binomial (n, p)
            # mean = n * (1-p) / p
            # var = n * (1-p) / p^2 => var / mean = 1 / p => p = mean / var
            p = min(max(mean / var, 0.01), 0.99)
            r = max(mean * p / (1.0 - p), 0.1)
            dist = stats.nbinom(r, p)
            lower_bound = float(dist.ppf(self.alpha / 2))
            upper_bound = float(dist.ppf(1.0 - self.alpha / 2))
            method_name = "negative_binomial"
        else:
            # Poisson distribution
            mu = max(mean, 0.01)
            dist = stats.poisson(mu)
            lower_bound = float(dist.ppf(self.alpha / 2))
            upper_bound = float(dist.ppf(1.0 - self.alpha / 2))
            method_name = "poisson"

        return {
            "expected": round(mean, 2),
            "lower_bound": round(lower_bound, 2),
            "upper_bound": round(upper_bound, 2),
            "sample_size": n,
            "data_quality": "sufficient",
            "method": method_name,
        }
