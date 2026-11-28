# Research Evaluation & Empirical Benchmarks

CityWatch undergoes rigorous scientific validation using rolling-origin backtesting, synthetic anomaly injection, and causal temporal leakage audits.

## 1. Rolling-Origin Backtesting Framework

To evaluate detection performance without lookahead bias, CityWatch simulates real operational conditions:

- At time step $t$, baselines are fit using strictly $t' < t$.
- Injected anomalies (step jumps, transient spikes, decaying ramps) are introduced at randomized intervals.
- The detector's output is compared against the ground truth injection schedule.

### Benchmark Results (60-day Empirical Run)

- **Evaluations**: 32 distinct periods
- **Precision**: 0.857
- **Recall**: 0.800
- **F1 Score**: 0.828
- **Mean Detection Delay**: 0.8 periods (anomalies detected within the first 24 hours of onset)

## 2. Zero Temporal Data Leakage Guarantee

CityWatch mathematically enforces causal baselines:
$$\hat{y}_t = f(\{y_{t-k} \mid k \ge 1\})$$

In unit test `test_07_future_observations_cannot_influence_historical_operational_detection` and script `experiments/run_evaluation.py`, future spikes of $1000\times$ volume are injected into future dates. The test asserts that historical baseline predictions and uncertainty bands remain identical to 8 decimal places.
