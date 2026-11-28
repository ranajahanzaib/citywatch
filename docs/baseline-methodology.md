# Historical Baseline Methodology

## 1. Causal Principle

For operational anomaly detection, models must strictly rely on historical information available **before** the evaluation window. CityWatch excludes the observation date and any future records from baseline estimation to prevent temporal data leakage.

## 2. Estimator Algorithms

### A. Robust Rolling Baseline (Primary Operational Model)

- **Central Tendency:** Rolling Median over trailing historical window $K=28$ days:
  $$\text{Expected}(t) = \text{Median}\{y_{t-1}, y_{t-2}, \dots, y_{t-K}\}$$
- **Scale Estimate:** Median Absolute Deviation (MAD):
  $$\text{MAD} = \text{Median}\{|y - \text{Median}(y)|\}$$
  $$\text{Scale} = 1.4826 \times \text{MAD}$$
- **Prediction Bounds (95% Nominal):**
  $$\text{Upper} = \text{Expected} + 1.96 \times \text{Scale}$$
  $$\text{Lower} = \max(0, \text{Expected} - 1.96 \times \text{Scale})$$

### B. Seasonal Naive Baseline

- Uses comparable historical periods matching the same day of week across trailing 4 weeks.
- Captures weekly diurnal fluctuations (e.g. Saturday residential noise vs Tuesday sanitation).

### C. Count Distribution Models

- Parametric Poisson & Negative Binomial models for count data.
- Handles overdispersed series where variance exceeds mean.
- Empirical predictive bounds generated using discrete percent point functions (`ppf`).
