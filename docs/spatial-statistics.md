# Spatial Statistics & Autocorrelation

## 1. Global Moran's I

Quantifies whether complaint deviations exhibit significant geographic clustering across New York:
$$I = \frac{N}{\sum_{i}\sum_{j} w_{ij}} \frac{\sum_{i}\sum_{j} w_{ij}(z_i - \bar{z})(z_j - \bar{z})}{\sum_{i}(z_i - \bar{z})^2}$$
Where $w_{ij}$ represents row-standardized H3 topological 1-ring adjacency. Significance is assessed via 999 random spatial permutations.

## 2. Local Indicators of Spatial Association (LISA)

Decomposes Moran's I into local cell contributions:
$$I_i = \frac{z_i - \bar{z}}{s^2} \sum_{j} w_{ij}(z_j - \bar{z})$$

Classifies each geographic cell into:

- **High-High (Hotspot Cluster):** Elevated cell surrounded by elevated neighbors.
- **Low-Low (Coldspot Cluster):** Low activity surrounded by low activity.
- **High-Low (Spatial Outlier):** High deviation cell isolated in normal background.
- **Low-High (Spatial Outlier):** Low activity cell surrounded by high activity.

## 3. Getis-Ord Gi* Hotspot Analysis

Computes standardized spatial clustering of high values including self-weight:
$$G_i^* = \frac{\sum_{j} w_{ij} x_j - \bar{X} \sum_{j} w_{ij}}{S \sqrt{\frac{N \sum_{j} w_{ij}^2 - (\sum_{j} w_{ij})^2}{N - 1}}}$$
