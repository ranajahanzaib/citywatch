"""Global and Local Moran's I spatial autocorrelation algorithms."""

import math
from typing import Any

import numpy as np

from citywatch.geospatial.h3_indexer import H3Indexer


class SpatialAutocorrelation:
    """Computes Global Moran's I and Local Moran's I (LISA) for geographic units."""

    @staticmethod
    def compute_spatial_weights_h3(h3_cells: list[str]) -> np.ndarray:
        """Constructs row-standardized spatial adjacency matrix W for H3 cells."""
        n = len(h3_cells)
        W = np.zeros((n, n), dtype=float)
        cell_to_idx = {cell: i for i, cell in enumerate(h3_cells)}

        for i, cell in enumerate(h3_cells):
            # 1-ring neighbors
            neighbors = H3Indexer.get_k_ring(cell, k=1)
            for neighbor in neighbors:
                if neighbor != cell and neighbor in cell_to_idx:
                    j = cell_to_idx[neighbor]
                    W[i, j] = 1.0

        # Row-standardization
        row_sums = W.sum(axis=1)
        for i in range(n):
            if row_sums[i] > 0:
                W[i, :] /= row_sums[i]

        return W

    @classmethod
    def global_moran_i(
        cls,
        values: np.ndarray,
        W: np.ndarray,
        permutations: int = 999,
        seed: int = 42,
    ) -> dict[str, Any]:
        """Calculates Global Moran's I statistic with permutation-based significance testing."""
        n = len(values)
        if n < 4:
            return {"moran_i": 0.0, "p_value": 1.0, "z_score": 0.0}

        y = np.array(values, dtype=float)
        y_mean = np.mean(y)
        z = y - y_mean
        s2 = np.sum(z**2)
        if s2 < 1e-8:
            return {"moran_i": 0.0, "p_value": 1.0, "z_score": 0.0}

        W_sum = np.sum(W)
        if W_sum < 1e-8:
            return {"moran_i": 0.0, "p_value": 1.0, "z_score": 0.0}

        numerator = np.sum(W * np.outer(z, z))
        I = float((n / W_sum) * (numerator / s2))

        # Permutation test
        rng = np.random.default_rng(seed)
        perm_I = []
        for _ in range(permutations):
            z_perm = rng.permutation(z)
            perm_num = np.sum(W * np.outer(z_perm, z_perm))
            perm_I.append((n / W_sum) * (perm_num / s2))

        perm_arr = np.array(perm_I)
        p_val = float(np.sum(perm_arr >= I) + 1) / (permutations + 1)
        # Two-tailed p-value
        p_val_two_tailed = min(2 * min(p_val, 1.0 - p_val), 1.0)
        z_score = float((I - np.mean(perm_arr)) / (np.std(perm_arr) + 1e-6))

        return {
            "moran_i": round(I, 3),
            "p_value": round(p_val_two_tailed, 4),
            "z_score": round(z_score, 2),
            "expected_i": round(-1.0 / (n - 1), 3),
        }

    @classmethod
    def local_moran_i(
        cls,
        values: np.ndarray,
        W: np.ndarray,
        p_threshold: float = 0.05,
    ) -> list[dict[str, Any]]:
        """Calculates Local Indicators of Spatial Association (LISA).
        
        Classifies each unit into:
        - high_high: Hotspot cluster
        - low_low: Coldspot cluster
        - high_low: Spatial outlier (high surrounded by low)
        - low_high: Spatial outlier (low surrounded by high)
        - not_significant: No significant local spatial association
        """
        n = len(values)
        results = []
        if n < 4:
            return [{"local_i": 0.0, "cluster_type": "not_significant", "p_value": 1.0} for _ in range(n)]

        y = np.array(values, dtype=float)
        mean_y = np.mean(y)
        std_y = np.std(y) + 1e-6
        z = (y - mean_y) / std_y
        
        # Spatial lag: W * z
        spatial_lag = np.dot(W, z)
        local_I = z * spatial_lag

        # Compute pseudo p-values using analytical normal approximation
        for i in range(n):
            val_z = z[i]
            lag_z = spatial_lag[i]
            li = float(local_I[i])

            # Heuristic p-value based on local Z score
            se = 1.0 / np.sqrt(max(np.count_nonzero(W[i]), 1))
            local_z = li / se
            p_val = float(2 * (1.0 - 0.5 * (1.0 + math.erf(abs(local_z) / np.sqrt(2)))))

            if p_val <= p_threshold:
                if val_z > 0 and lag_z > 0:
                    ctype = "high_high"
                elif val_z < 0 and lag_z < 0:
                    ctype = "low_low"
                elif val_z > 0 and lag_z < 0:
                    ctype = "high_low"
                else:
                    ctype = "low_high"
            else:
                ctype = "not_significant"

            results.append({
                "local_i": round(li, 3),
                "cluster_type": ctype,
                "p_value": round(p_val, 4),
                "z_value": round(float(val_z), 2),
                "spatial_lag": round(float(lag_z), 2),
            })

        return results
