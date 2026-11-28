# Temporal Anomaly Detection & Citywide Adjustments

## 1. Robust Standardized Residuals

For each geographic cell and category:
$$\text{Robust } Z = \frac{\text{Observed} - \text{Expected}}{1.4826 \times \text{MAD}}$$

## 2. Dual Significance Safeguards

CityWatch enforces both statistical and operational relevance:

1. **Statistical Threshold:** Robust $Z \ge 2.5$ OR $\text{Observed} > \text{Upper Bound}$
2. **Operational Threshold:** $\text{Excess} \ge 3.0$ complaints AND $\text{Relative Deviation} \ge 35\%$

## 3. Citywide-Adjusted Local Detection

To prevent citywide ambient spikes (such as freezing temperatures driving heating complaints everywhere) from triggering false localized alarms, CityWatch calculates:
$$\text{Factor} = \frac{\text{Citywide Observed} - \text{Focal Observed}}{\text{Citywide Expected} - \text{Focal Expected}}$$
$$\text{Local Expected}_{\text{Adjusted}} = \text{Historical Expected} \times \text{Factor}$$

Excluding the focal cell from the citywide denominator guarantees zero self-influence.
