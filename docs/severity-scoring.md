# Multi-Criteria Severity Scoring

CityWatch rates every detected anomaly and emerging event using an explainable 0–100 composite index calculated across 6 orthogonal dimensions.

## Component Weighting

| Component                 | Weight | Mathematical Formulation                                   | Rationale                                               |
| ------------------------- | ------ | ---------------------------------------------------------- | ------------------------------------------------------- |
| **Statistical Deviation** | 30%    | $\min(30, \text{Robust } Z \times 6)$                      | Distance from historical baseline in units of MAD       |
| **Relative Increase**     | 20%    | $\min(20, \frac{y - \hat{y}}{\max(\hat{y}, 1)} \times 10)$ | Multiplicative change relative to baseline expectations |
| **Absolute Excess**       | 20%    | $\min(20, (y - \hat{y}) \times 1.0)$                       | Physical volume of complaints beyond expected count     |
| **Temporal Persistence**  | 15%    | $\min(15, \text{duration\_days} \times 3.75)$              | Longevity of the anomalous condition over time          |
| **Spatial Extent**        | 10%    | $\min(10, \text{affected\_cells} \times 2.5)$              | Geographic footprint across adjacent H3 hexagonal cells |
| **Recent Acceleration**   | 5%     | $\min(5, \Delta \text{excess}_{t, t-1} \times 1.0)$        | Velocity of growth between consecutive observation days |

$$\text{Severity Score} = \sum_{i=1}^6 w_i \cdot s_i \in [0, 100]$$

## Severity Bands

- **Normal (0 – 24)**: Background noise and expected seasonal variability.
- **Elevated (25 – 49)**: Mildly unusual activity warranting observation.
- **Moderate (50 – 69)**: Clear statistical outlier requiring operational awareness.
- **High (70 – 84)**: Significant localized problem with elevated community impact.
- **Exceptional (85 – 100)**: Severe, multi-cell or sustained municipal crisis.
