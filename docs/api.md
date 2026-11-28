# API Reference

The CityWatch REST API is built on FastAPI and DuckDB, providing high-performance analytical endpoints over columnar Parquet datasets.

## Base URL

`http://localhost:8000/api/v1`

## Key Endpoints

### System & Health

- `GET /health`: System status, uptime, and database connection.
- `GET /ready`: Readiness probe verifying data snapshot availability.

### City & Overview

- `GET /cities`: List supported cities and coverage boundaries.
- `GET /cities/{id}/overview`: 30-day aggregate metrics, top complaint categories, and active emerging event counts.

### Geospatial Hexagons

- `GET /map/hexagons`: Query H3 hexagonal cells for a given date and category.
  - Query parameters:
    - `date` (string, `YYYY-MM-DD`): Target observation date.
    - `category_id` (string, optional): Specific complaint category.
    - `resolution` (int, default `8`): H3 resolution (6, 7, 8, 9).
  - Returns array of `H3HexagonData` with `observed_count`, `expected_count`, `excess_count`, `robust_z_score`, `severity_score`.

### Emerging Events

- `GET /events`: Active and historical clustered emerging events.
  - Query parameters: `category_id`, `borough`, `min_severity`, `lifecycle`.
- `GET /events/{id}`: Detailed event profile with lifecycle trajectory and spatial footprint.
- `GET /events/{id}/footprint`: GeoJSON FeatureCollection of affected H3 hexagon geometries.

### Spatial Statistics

- `GET /spatial/statistics`: Global Moran's I, p-value, and LISA cluster distribution (High-High, Low-Low, High-Low, Low-High).

### Laboratory

- `POST /laboratory/run`: Sandbox endpoint for ad-hoc parameter sensitivity testing.
