# Change-Point Detection (CUSUM)

CityWatch detects persistent structural regime shifts in complaint volume using Cumulative Sum (CUSUM) change-point analysis on historical baseline residuals.

## Formulation

Let $y_t$ be the observed complaint count at period $t$, and $\hat{y}_t$ be the expected baseline count. The standardized baseline residual is:

$$e_t = \frac{y_t - \hat{y}_t}{\sigma_t}$$

The two-sided tabular CUSUM statistics $S_t^+$ and $S_t^-$ monitor positive and negative drift away from zero:

$$S_t^+ = \max(0, S_{t-1}^+ + e_t - k)$$
$$S_t^- = \max(0, S_{t-1}^- - e_t - k)$$

where:

- $k$: Reference allowance (typically $k = 0.5$, absorbing acceptable small variations).
- $h$: Decision threshold (typically $h = 4.0$ or $5.0$).

When $S_t^+ > h$, a positive structural regime shift is flagged, identifying the exact timestamp where complaint dynamics changed permanently rather than fluctuating as a single-day transient spike.

## Application in CityWatch

- Differentiates short-lived episodic spikes (e.g. single noisy block party) from sustained structural crises (e.g. recurring boiler failures or sewer line collapse).
- Evaluated in `/changepoints` API endpoint and highlighted in the Area Inspector and Signals Observatory.
