# CityWatch — Urban Anomaly Detection & Emerging Problem Discovery

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](./LICENSE)
[![Python: 3.12](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![Next.js: 15](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![DuckDB](https://img.shields.io/badge/DuckDB-Analytical%20Engine-amber.svg)](https://duckdb.org/)
[![Uber H3](https://img.shields.io/badge/H3-Hexagonal%20Grid-green.svg)](https://h3geo.org/)

> **An independent urban research observatory that detects statistically unusual changes in municipal service requests.**

---

![CityWatch Observatory Overview](docs/screenshots/overview.png)

---

## The Core Product Vision

Traditional municipal dashboards answer:

> **"Where are the most complaints?"**

CityWatch answers:

> **"Where are complaints increasing unusually relative to what is normally expected for that location and time?"**

A high-density commercial district receiving 500 noise complaints on a Saturday is behaving normally. A quiet residential enclave receiving 10 complaints that suddenly spikes to 60 represents an exceptional 500% deviation and an emerging local signal. CityWatch identifies, quantifies, visualizes, and explains these deviations in real time using causal rolling baselines, spatial autocorrelation, and spatiotemporal clustering.

---

## Visual Tour & Interface Showcase

### 1. Geospatial H3 Hexagon Map & Emerging Events (`/explore`)

High-performance GPU-rendered Uber H3 hexagon tessellation (Resolution 7 community scale & Resolution 8 street scale) overlaid with active spatial anomaly clusters, excess counts, and interactive cell inspector.

![Geospatial Exploration](docs/screenshots/explore-geospatial.png)

### 2. Emerging Anomaly Signals & Confidence Scoring (`/signals`)

Ranked anomaly feed with dual-threshold statistical criteria, relative deviations, robust Z-scores, and severity bands (0–100 scale).

![Signals Observatory](docs/screenshots/signals-anomalies.png)

### 3. Spatial Autocorrelation & LISA Hotspot Analysis (`/spatial-analysis`)

Global Moran's I permutation tests, Moran scatterplots, and Local Indicators of Spatial Association (LISA) identifying High-High clusters and High-Low spatial outliers across New York City.

![Spatial Statistics](docs/screenshots/spatial-statistics-lisa.png)

### 4. Cross-Entity Comparative Benchmarking (`/compare`)

Multi-borough and cross-category comparative studio enabling side-by-side time-series trend analysis, cumulative volumes, and baseline residual decomposition.

![Comparative Studio](docs/screenshots/cross-entity-compare.png)

### 5. Interactive Parameter Calibration Laboratory (`/laboratory`)

In-browser backtesting sandbox allowing researchers and operators to adjust rolling baseline windows, minimum MAD thresholds, Poisson p-values, and cluster radius parameters.

![Calibration Laboratory](docs/screenshots/detection-laboratory.png)

### 6. Command-Line Detection & Ingestion Pipeline (CLI)

Automated analytical pipeline processing municipal open data from ingestion through spatial indexing, DuckDB aggregation, baseline fitting, and atomic Parquet snapshot generation.

![CityWatch CLI Pipeline Demo](docs/screenshots/cli-demo.png)

---

## Key Capabilities

- **Causal Historical Baselines:** Strictly historical rolling median, Median Absolute Deviation (MAD), and discrete count models with 95% predictive intervals.
- **Citywide-Adjusted Local Anomalies:** Dynamically conditions on citywide ambient trends (e.g. cold snaps) while isolating hyper-localized infrastructure disruptions with zero self-influence.
- **Spatial Autocorrelation & Clusters:** Global Moran's I permutation tests, Local Moran's I (LISA) identifying High-High hotspot clusters and spatial outliers, and Getis-Ord Gi* hotspots.
- **Spatiotemporal Event Discovery:** Clusters adjacent H3 hexagon anomalies across space and time into cohesive emerging events with active lifecycle states.
- **Explainable Anomaly Summaries:** Generates deterministic, evidence-based natural language summaries with zero hallucination.
- **The Urban Pulse:** Signature cinematic full-screen presentation mode visualizing temporal anomaly wave propagation across New York City.

---

## Technology Stack

| Layer                 | Technology                                                      |
| --------------------- | --------------------------------------------------------------- |
| **Frontend**          | Next.js 15, React 19, TypeScript, Tailwind CSS                  |
| **Geospatial & GPU**  | MapLibre GL JS, deck.gl (H3HexagonLayer, GeoJsonLayer), Uber H3 |
| **Charts & Visuals**  | Apache ECharts, ECharts-for-React                               |
| **State Management**  | Zustand, TanStack Query                                         |
| **Backend API**       | FastAPI, Pydantic, Uvicorn                                      |
| **Analytical Engine** | DuckDB, Polars, PyArrow, Parquet                                |
| **Scientific & ML**   | NumPy, SciPy, Statsmodels, Scikit-learn, Shapely                |
| **Tooling & Build**   | uv (Python), pnpm (Node.js), Docker & Docker Compose            |

---

## Quick Start

### 1. Prerequisites

- Python 3.12 with [uv](https://github.com/astral-sh/uv)
- Node.js 22 with [pnpm](https://pnpm.io/)
- Docker & Docker Compose (optional, for containerized run)

### 2. Setup & Ingestion

```bash
# Clone the repository
git clone https://github.com/ranajahanzaib/citywatch.git
cd citywatch

# Setup Python & Node dependencies
make setup

# Run demo pipeline (generates calibrated data & runs baselines, anomalies, and event clustering)
make demo
```

### 3. Launch Development Servers

```bash
make dev
```

- **Web Application:** `http://localhost:3000`
- **FastAPI Backend & Interactive OpenAPI Docs:** `http://localhost:8000/api/v1/docs`

---

## Application Routes

- `/` — Immersive landing page and city overview
- `/explore` — Flagship interactive map-centric workspace with 2D/3D extruded H3 hexagons, area inspector, and layer controls
- `/signals` — Emerging Signals Observatory feed with ranked events and split-panel map
- `/signals/[id]` — Deep-dive investigative event report and scientific evidence
- `/neighborhoods` & `/neighborhoods/[id]` — Neighborhood Tabulation Area (NTA) profiles
- `/categories` & `/categories/[id]` — 11 canonical complaint taxonomy families
- `/compare` — Multi-entity comparative benchmarking workspace
- `/timeline` — Historical signal time-travel and playback
- `/spatial-analysis` — Spatial Analysis Studio (Global & Local Moran's I, LISA quadrants, Moran scatterplot)
- `/laboratory` — Interactive hyperparameter backtesting sandbox
- `/research` — Scientific benchmarks and synthetic injection results
- `/data` — Data Quality Observatory and snapshot manifests
- `/methodology` — Interactive scientific publication
- `/about` — Observatory mission, architecture, and responsible data ethics

---

## Testing & Quality Assurance

```bash
# Run all Python unit and scientific tests (pytest)
make test-python

# Run frontend tests (vitest)
make test-web

# Build production artifacts
make build
```

---

## Docker Deployment

```bash
# Start full containerized stack via Docker Compose
docker compose up --build -d

# Check API health
curl http://localhost:8000/api/v1/health
```

---

## Documentation Suite

CityWatch provides comprehensive technical and scientific documentation across all system layers:

### Architecture & Data Engineering

- [System Architecture](docs/architecture.md) — High-level architecture and component interactions
- [Data Sources & Ingestion](docs/data-sources.md) — Socrata API protocols and NYC 311 schemas
- [Data Dictionary](docs/data-dictionary.md) — Normalized schema attributes and quality flags
- [Data Ingestion Engine](docs/data-ingestion.md) — Checkpointing, deduplication, and backoff policies
- [Geospatial Processing](docs/geospatial-processing.md) — Uber H3 indexing and 2020 NTA polygon boundaries

### Statistical Intelligence & Detection

- [Historical Baseline Methodology](docs/baseline-methodology.md) — Causal rolling median, MAD, and count distributions
- [Anomaly Detection](docs/anomaly-detection.md) — Dual-threshold criteria and citywide adjustments
- [Spatial Statistics (LISA)](docs/spatial-statistics.md) — Global Moran's I and High-Low spatial outliers
- [Change-Point Detection (CUSUM)](docs/change-point-detection.md) — Structural regime shifts in baseline residuals
- [Emerging Event Discovery](docs/event-discovery.md) — Spatiotemporal clustering and lifecycle states
- [Severity Scoring (0–100)](docs/severity-scoring.md) — Multi-criteria composite index formulation
- [Evaluation & Benchmarks](docs/evaluation.md) — Rolling-origin backtesting and zero temporal leakage audits
- [Research Reproducibility](docs/reproducibility.md) — Step-by-step reproduction instructions and snapshot manifests

### Platform, Security & Operations

- [REST API Reference](docs/api.md) — FastAPI analytical endpoints and query parameters
- [Frontend Architecture](docs/frontend.md) — Next.js 15 routing, deck.gl GPU rendering, and ECharts
- [Design System & Tokens](docs/design-system.md) — Perceptually calibrated palettes and typography
- [Performance Architecture](docs/performance.md) — DuckDB columnar queries and GPU hardware acceleration
- [Security Safeguards](docs/security.md) — Parameter bounds, parameterized SQL, and resource limits
- [Privacy & Responsible Data](docs/privacy.md) — Differential privacy, cell suppression, and ethics
- [Known Limitations](docs/limitations.md) — Reporting biases and statistical boundary conditions
- [Deployment Guide](docs/deployment.md) — Docker Compose and multi-stage container builds
- [Contributing Guide](docs/contributing.md) — Standards, environment setup, and contribution workflow

---

## License & Custom Work

[![Hire me](https://img.shields.io/badge/Open%20to%20work-work%40withrana.com-brightgreen)](mailto:work@withrana.com) [![LinkedIn](https://img.shields.io/badge/LinkedIn-workwithrana-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/workwithrana)
[![Upwork](https://img.shields.io/badge/Upwork-Hire%20Me-14A800?style=flat&logo=upwork&logoColor=white)](https://www.upwork.com/freelancers/~01bbcf6edb91a8df5f)
[![Contra](https://img.shields.io/badge/Contra-Hire%20Me-000000?style=flat)](https://contra.com/ranajahanzaib/)

**License:** MIT, see [LICENSE](LICENSE). Free for personal, academic, and commercial use.

**Author:** Rana Jahanzaib

**Need this built for your stack?** Email me what you're working on: work@withrana.com
