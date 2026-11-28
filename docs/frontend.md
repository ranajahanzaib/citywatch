# Frontend Architecture & Next.js Implementation

The CityWatch frontend is a responsive Next.js 15 application built with React 19, Tailwind CSS, MapLibre GL JS, deck.gl, and Apache ECharts.

## Route Map

| Route                 | View Description                           | Key Technologies                                           |
| --------------------- | ------------------------------------------ | ---------------------------------------------------------- |
| `/`                   | Observatory Landing & High-Level Pulse     | Motion, Metric Badges, Preview DeckMap                     |
| `/explore`            | Full-Screen Analytical Workspace           | MapLibre GL, deck.gl H3HexagonLayer (2D/3D), AreaInspector |
| `/signals`            | Emerging Signals Split-Panel Directory     | TanStack Table, Severity Meters, Geo Previews              |
| `/signals/[id]`       | Event Investigation Dossier                | ECharts TimeSeries, Timeline Scrubber, Explanations        |
| `/neighborhoods`      | 2020 NTA Directory & Metrics               | Sorting, Search, Top Problem Tags                          |
| `/neighborhoods/[id]` | Neighborhood Profile & Outlier Analysis    | Historical Baseline Ribbon, Diurnal Heatmap                |
| `/categories`         | 11-Family Taxonomy Directory               | Categorical Distribution Charts                            |
| `/categories/[id]`    | Category Deep-Dive                         | Day $\times$ Hour Heatmap, Spatial Dispersion              |
| `/compare`            | Multi-Entity Comparative Workspace         | Multi-series ECharts Overlay (up to 4 areas)               |
| `/spatial-analysis`   | Moran's I & LISA Spatial Outliers          | Moran Scatterplot, LISA Cluster Layer                      |
| `/timeline`           | Historical Time-Travel Scrubbing           | Slider Controls, Play/Pause State, Step Navigation         |
| `/laboratory`         | Interactive Detection Parameter Backtester | Threshold Sliders, Instant Metric Re-evaluation            |
| `/research`           | Empirical Evaluation Benchmarks            | Precision-Recall Curves, Causal Proof Charts               |
| `/data`               | Data Quality & Snapshot Observatory        | Completeness Gauges, Parquet Manifest Inspector            |
| `/methodology`        | Scientific Publication & Explanations      | Interactive Formula Callouts, Case Studies                 |
| `/about`              | Architecture, Mission, & Ethics            | System Diagrams, Privacy Controls                          |
