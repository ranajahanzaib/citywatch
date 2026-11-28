"""Getis-Ord Gi* hotspot analysis."""

import math
from typing import Any

import numpy as np


class GetisOrdGiStar:
    """Calculates Getis-Ord Gi* statistics for spatial clustering of high/low values."""

    @staticmethod
    def compute_gi_star(values: np.ndarray, W: np.ndarray) -> list[dict[str, Any]]:
        """Calculates Gi* z-score and significance for each spatial unit."""
        n = len(values)
        if n < 3:
            return [{"gi_z_score": 0.0, "p_value": 1.0, "is_hotspot": False} for _ in range(n)]

        x = np.array(values, dtype=float)
        x_bar = float(np.mean(x))
        s = float(np.std(x, ddof=1))
        if s < 1e-6:
            s = 0.5

        # Binary adjacency with self-loop for standard Getis-Ord Gi*
        W_bin = (W > 0).astype(float)
        np.fill_diagonal(W_bin, 1.0)
        
        results = []
        for i in range(n):
            w_i = W_bin[i, :]
            sum_w = float(np.sum(w_i))
            sum_w_sq = float(np.sum(w_i**2))
            
            numerator = float(np.sum(w_i * x)) - x_bar * sum_w
            radicand = (n * sum_w_sq - sum_w**2) / max(n - 1.0, 1.0)
            denominator = s * np.sqrt(max(radicand, 1e-6))
            
            if abs(denominator) > 1e-6:
                z = float(numerator / denominator)
            else:
                z = 0.0

            p_val = float(2 * (1.0 - 0.5 * (1.0 + math.erf(abs(z) / np.sqrt(2)))))
            
            results.append({
                "gi_z_score": round(z, 2),
                "p_value": round(p_val, 4),
                "is_hotspot": bool(z >= 1.96 and p_val <= 0.05),
                "is_coldspot": bool(z <= -1.96 and p_val <= 0.05),
            })

        return results
