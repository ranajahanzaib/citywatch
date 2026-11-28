"""Unit tests for baseline engines."""

from citywatch.baselines.count_models import CountDistributionBaseline
from citywatch.baselines.robust_rolling import RobustRollingBaseline
from citywatch.baselines.seasonal_naive import SeasonalNaiveBaseline


def test_robust_rolling_baseline_constant():
    baseline = RobustRollingBaseline()
    series = [10.0] * 20
    res = baseline.fit_predict(series)
    assert res["expected"] == 10.0
    assert res["lower_bound"] <= 10.0
    assert res["upper_bound"] >= 10.0
    assert res["data_quality"] == "sufficient"

def test_robust_rolling_outlier_resilience():
    baseline = RobustRollingBaseline()
    # 19 values around 10, one extreme historical outlier 100
    series = [10.0] * 19 + [100.0]
    res = baseline.fit_predict(series)
    # Median should remain around 10 despite the 100
    assert res["expected"] == 10.0
    assert res["scale"] < 10.0

def test_seasonal_naive_baseline():
    baseline = SeasonalNaiveBaseline(trailing_weeks=4)
    mondays = [25.0, 26.0, 24.0, 25.0]
    res = baseline.fit_predict(mondays)
    assert res["expected"] == 25.0
    assert res["sample_size"] == 4

def test_count_distribution_poisson():
    baseline = CountDistributionBaseline()
    series = [5.0, 4.0, 6.0, 5.0, 5.0] * 4
    res = baseline.fit_predict(series, use_negative_binomial=False)
    assert 4.5 <= res["expected"] <= 5.5
    assert res["lower_bound"] < res["expected"]
    assert res["upper_bound"] > res["expected"]
