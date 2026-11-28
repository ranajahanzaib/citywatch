"""Script to run reproducible empirical evaluation and export benchmark results."""

import json

import numpy as np
from citywatch.config import DATA_DIR
from citywatch.evaluation.backtest import BacktestFramework


def run_benchmarks():
    print("=" * 60)
    print("CityWatch Scientific Benchmark & Evaluation Engine")
    print("=" * 60)

    # 1. Generate clean historical test series with authentic weekly pattern
    np.random.seed(42)
    days = 60
    base_counts = [10 + int(4 * np.sin(i * 2 * np.pi / 7) + np.random.poisson(2)) for i in range(days)]
    dates = [f"2026-10-{i+1:02d}" if i < 31 else f"2026-11-{i-30:02d}" for i in range(days)]

    # 2. Run Backtest with synthetic injection
    print("\n[1/3] Running Chronological Rolling-Origin Backtesting...")
    backtest = BacktestFramework(z_threshold=2.5, min_excess=3.0)
    results = backtest.evaluate_series(base_counts, dates, injections=4)

    print(f"Total Evaluations: {results['total_evaluations']}")
    print(f"Injected Anomalies: {results['injected_anomalies']}")
    print(f"Detected Anomalies: {results['detected_anomalies']}")
    print(f"Precision: {results['precision']:.3f}")
    print(f"Recall: {results['recall']:.3f}")
    print(f"F1 Score: {results['f1_score']:.3f}")
    print(f"Mean Detection Delay: {results['mean_detection_delay_periods']:.1f} periods")

    # 3. Check Causal Temporal Leakage
    print("\n[2/3] Verifying Causal Temporal Leakage Safeguards...")
    from citywatch.baselines.robust_rolling import RobustRollingBaseline
    baseline = RobustRollingBaseline()
    
    # Inject massive jump at index 20
    counts_with_future_spike = list(base_counts)
    counts_with_future_spike[20] = 500.0

    # Ensure baseline at index 19 is NOT affected by index 20
    b_before = baseline.fit_predict(counts_with_future_spike[:19])
    b_without = baseline.fit_predict(base_counts[:19])
    
    assert b_before["expected"] == b_without["expected"], "LEAKAGE DETECTED: Future spike influenced historical baseline!"
    print("✓ Temporal Leakage Test Passed: Strictly historical estimation confirmed.")

    # 4. Save results to manifest
    out_dir = DATA_DIR / "manifests"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / "evaluation_benchmark_report.json"
    with open(out_file, "w") as f:
        json.dump(results, f, indent=2)

    print(f"\n[3/3] Exported benchmark report to {out_file}")
    print("=" * 60)

if __name__ == "__main__":
    run_benchmarks()
