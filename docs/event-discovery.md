# Emerging Event Discovery & Spatiotemporal Clustering

## 1. Connected Component Spatiotemporal Clustering

Isolated anomalous cells are clustered into cohesive real-world events based on three criteria:

1. **Taxonomy Compatibility:** Shared canonical complaint category.
2. **Spatial Proximity:** Topological adjacency (H3 1-ring neighbors) or shared cell.
3. **Temporal Overlap:** Observations within $\le 2$ days temporal gap.

## 2. Event Lifecycle State Machine

```text
Candidate (1 period / single cell)
    ↓
Emerging (multi-cell or 2-3 consecutive periods)
    ↓
Persistent (4+ consecutive periods elevated)
    ↓
Declining (>50% drop from peak excess)
    ↓
Returned to Baseline (excess drops to zero)
```

## 3. Transparent Severity Index (0–100)

| Component             | Weight | Mathematical Definition                                |
| --------------------- | ------ | ------------------------------------------------------ |
| Statistical Deviation | 30%    | $\min(1.0, \text{Robust } Z / 5.0) \times 30$          |
| Relative Increase     | 20%    | $\min(1.0, \text{Relative Deviation} / 3.0) \times 20$ |
| Absolute Excess       | 20%    | $\min(1.0, \text{Excess} / 20.0) \times 20$            |
| Signal Persistence    | 15%    | $\min(1.0, \text{Periods} / 5.0) \times 15$            |
| Spatial Extent        | 10%    | $\min(1.0, \text{Cell Count} / 5.0) \times 10$         |
| Recent Acceleration   | 5%     | $\min(1.0, \text{Acceleration} / 5.0) \times 5$        |
