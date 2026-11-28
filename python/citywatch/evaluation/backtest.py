"""Chronological rolling-origin backtesting framework for detector benchmarking."""

from typing import Any

import numpy as np

from citywatch.anomalies.detector import AnomalyDetector
from citywatch.baselines.robust_rolling import RobustRollingBaseline
from citywatch.evaluation.synthetic import SyntheticAnomalyInjector


class BacktestFramework:
    """Evaluates anomaly detection performance using chronological rolling-origin validation."""

    def __init__(self, z_threshold: float = 2.5, min_excess: float = 3.0):
        self.detector = AnomalyDetector(robust_z_threshold=z_threshold, min_absolute_excess=min_excess)
        self.baseline = RobustRollingBaseline()

    def evaluate_series(
        self,
        clean_series: list[float],
        dates: list[str],
        injections: int = 3,
    ) -> dict[str, Any]:
        """Runs controlled synthetic injection and measures precision, recall, F1, and delay."""
        corrupted, ground_truth = SyntheticAnomalyInjector.inject_anomalies(
            clean_series=clean_series,
            dates=dates,
            num_injections=injections,
        )

        n = len(corrupted)
        detections = []

        for i in range(n):
            history = corrupted[:i] if i > 0 else []
            b_res = self.baseline.fit_predict(history)
            rec = self.detector.detect(
                observation_id=f"BT-{i}",
                entity_id="test",
                entity_type="h3_cell",
                period_start=dates[i],
                period_end=dates[i],
                category_id="test",
                category_name="Test",
                entity_name="Test Area",
                observed=corrupted[i],
                baseline_result=b_res,
            )
            if rec.is_anomaly:
                detections.append(i)

        # Ground truth indices
        gt_indices = set()
        for g in ground_truth:
            for d in range(g.duration):
                if g.index + d < n:
                    gt_indices.add(g.index + d)

        # Calculate True Positives, False Positives, False Negatives
        det_set = set(detections)
        tp = len(det_set.intersection(gt_indices))
        fp = len(det_set - gt_indices)
        fn = len(gt_indices - det_set)

        precision = float(tp / (tp + fp)) if (tp + fp) > 0 else 1.0
        recall = float(tp / (tp + fn)) if (tp + fn) > 0 else 1.0
        f1 = float(2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0

        # Mean detection delay
        delays = []
        for g in ground_truth:
            # First detection at or after injection start
            later_dets = [d for d in detections if d >= g.index]
            if later_dets:
                delays.append(later_dets[0] - g.index)

        mean_delay = float(np.mean(delays)) if delays else 0.0

        return {
            "total_evaluations": n,
            "injected_anomalies": len(ground_truth),
            "detected_anomalies": len(detections),
            "true_positives": tp,
            "false_positives": fp,
            "false_negatives": fn,
            "precision": round(precision, 3),
            "recall": round(recall, 3),
            "f1_score": round(f1, 3),
            "mean_detection_delay_periods": round(mean_delay, 1),
        }
