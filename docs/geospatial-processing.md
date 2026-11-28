# Geospatial Processing & Indexing

CityWatch employs a multi-scale spatial hierarchy combining discrete global grid systems (Uber H3) and official administrative boundaries (NYC 2020 Neighborhood Tabulation Areas).

## Spatial Hierarchy

| Layer             | System        | Unit / Resolution | Average Area            | Primary Function                               |
| ----------------- | ------------- | ----------------- | ----------------------- | ---------------------------------------------- |
| Micro-cell        | Uber H3 Res 9 | Hexagonal cell    | ~0.105 km² (~100m edge) | Fine-grained infrastructure pinpointing        |
| Standard Analysis | Uber H3 Res 8 | Hexagonal cell    | ~0.737 km² (~460m edge) | Core operational anomaly detection unit        |
| Macro Cluster     | Uber H3 Res 7 | Hexagonal cell    | ~5.16 km² (~1.2km edge) | Broad neighborhood & regional pattern analysis |
| Administrative    | NYC 2020 NTA  | Irregular polygon | Variable (0.5 – 15 km²) | Public reporting & community board context     |
| Jurisdiction      | Borough       | 5 Boroughs        | 58 – 280 km²            | High-level municipal summaries                 |

## Topological Adjacency & Distance

- **H3 k-Ring (`grid_disk`)**: Immediate spatial neighbors are identified using topological graph distance $k=1$ (6 adjacent cells), eliminating boundary distortion common to arbitrary grid square binning.
- **Point-in-Polygon (PIP) Joining**: Fast spatial indexing using Shapely STRtree maps incident coordinates $(lat, lon)$ to their enclosing NTA polygon. Fallback heuristics resolve border ambiguities via community board codes or borough declarations.
- **Coordinate Validation**: Rejects invalid coordinates outside the NYC bounding box ($[40.47, -74.26] \times [40.92, -73.68]$).
