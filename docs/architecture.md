# CityWatch System Architecture

## Overview

CityWatch is an independent urban research observatory designed to detect statistically unusual changes in municipal service requests.

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        CITYWATCH WEB (Next.js 15)                      │
│                                                                        │
│  Explore · Signals · Neighborhoods · Categories · Spatial · Timeline  │
│  MapLibre GL + deck.gl (GPU H3 Layers) · Apache ECharts · Zustand      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / REST
┌───────────────────────────────────▼────────────────────────────────────┐
│                       FASTAPI ANALYTICAL BACKEND                       │
│                                                                        │
│  /api/v1/map/hexagons · /api/v1/events · /api/v1/spatial/statistics    │
│  DuckDB Analytical Query Engine · Columnar Projection Pushdown         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Parquet Files
┌───────────────────────────────────▼────────────────────────────────────┐
│                    OFFLINE / SCHEDULED DATA PIPELINE                   │
│                                                                        │
│  1. Ingestion: NYC 311 Socrata Open Data API (erm2-nwe9)               │
│  2. Normalization: Timezone America/New_York + Taxonomy Mapping        │
│  3. Geospatial: Uber H3 Indexing (Res 6-9) + NTA Spatial Joins         │
│  4. Aggregation: Polars multi-scale spatiotemporal grids               │
│  5. Baselines: Robust Rolling Median + 1.4826 × MAD                    │
│  6. Detection: Robust Z + Exceedance + Citywide-Adjusted Ratios        │
│  7. Spatial: Global Moran's I + LISA Local Clusters + Getis-Ord Gi*    │
│  8. Clustering: Spatiotemporal Connected Components (Emerging Events)  │
│  9. Snapshot Publication: Atomic dataset manifests                     │
└────────────────────────────────────────────────────────────────────────┘
```

## Core Components

1. **Frontend (`apps/web`)**: Next.js 15, React 19, TypeScript, Tailwind CSS, MapLibre GL JS, deck.gl H3HexagonLayer, Apache ECharts, TanStack Query, Zustand.
2. **Backend API (`apps/api/citywatch_api`)**: FastAPI, Pydantic, DuckDB, GZip middleware, CORS.
3. **Core Engine (`python/citywatch`)**: Polars, NumPy, SciPy, Shapely, H3.
