# AGENTS.md — CityWatch Developer Guide

## Repository Structure

- `apps/web/`: Next.js 15 frontend application with MapLibre GL, deck.gl, and Apache ECharts.
- `apps/api/`: FastAPI REST backend with DuckDB analytical repository.
- `packages/shared-types/`: Shared TypeScript models and interfaces.
- `python/citywatch/`: Core statistical baseline, anomaly detection, spatial statistics, and clustering pipeline.
- `configs/`: JSON configuration for cities, categories, and detection hyperparameters.
- `data/`: Local Parquet storage for raw, normalized, aggregates, anomalies, and events.

## Common Agent Commands

```bash
# Ingest and run full pipeline
PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py pipeline

# Run Python tests
PYTHONPATH=python:apps/api .venv/bin/pytest tests/

# Run Frontend tests
pnpm --filter @citywatch/web test

# Build Frontend
pnpm --filter @citywatch/web build
```
