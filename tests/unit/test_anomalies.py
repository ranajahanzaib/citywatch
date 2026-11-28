"""Unit tests for anomaly detection and severity."""

from citywatch.anomalies.citywide_adjusted import CitywideAdjuster
from citywatch.anomalies.detector import AnomalyDetector


def test_anomaly_detector_detects_spike():
    detector = AnomalyDetector(robust_z_threshold=2.5, min_absolute_excess=3.0)
    baseline_res = {
        "expected": 5.0,
        "scale": 1.0,
        "upper_bound": 7.0,
        "lower_bound": 3.0,
        "sample_size": 20,
        "data_quality": "sufficient",
        "method": "robust_rolling",
    }
    
    # 25 complaints when 5 expected -> z = (25-5)/1 = 20
    rec = detector.detect(
        observation_id="TEST-1",
        entity_id="cell_1",
        entity_type="h3_cell",
        period_start="2026-11-28",
        period_end="2026-11-28",
        category_id="noise",
        category_name="Noise",
        entity_name="Williamsburg",
        observed=25.0,
        baseline_result=baseline_res,
    )
    assert rec.is_anomaly is True
    assert rec.robust_z_score == 20.0
    assert rec.excess_count == 20.0
    assert rec.severity.total_score >= 50.0

def test_anomaly_detector_rejects_minor_deviation():
    detector = AnomalyDetector(robust_z_threshold=2.5, min_absolute_excess=3.0)
    baseline_res = {
        "expected": 5.0,
        "scale": 1.0,
        "upper_bound": 7.0,
        "lower_bound": 3.0,
        "sample_size": 20,
        "data_quality": "sufficient",
        "method": "robust_rolling",
    }
    # 6 complaints when 5 expected
    rec = detector.detect(
        observation_id="TEST-2",
        entity_id="cell_2",
        entity_type="h3_cell",
        period_start="2026-11-28",
        period_end="2026-11-28",
        category_id="noise",
        category_name="Noise",
        entity_name="Central Park",
        observed=6.0,
        baseline_result=baseline_res,
    )
    assert rec.is_anomaly is False

def test_citywide_adjuster_excludes_focal_area():
    adjuster = CitywideAdjuster()
    # If citywide volume doubled (200 obs vs 100 exp)
    factor = adjuster.compute_adjustment_factor(
        citywide_observed=200.0,
        citywide_expected=100.0,
        focal_observed=10.0,
        focal_expected=5.0,
    )
    # Adjustment factor should reflect citywide condition
    assert factor > 1.5
    local_adj = adjuster.adjust_local_expected(10.0, factor)
    assert local_adj > 15.0
