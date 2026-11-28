# Research Reproducibility Guide

All statistical outputs, model estimates, spatial clusters, and anomaly records in CityWatch are 100% reproducible through version-locked dependencies, fixed PRNG seeds, and atomic snapshot manifests.

## Step-by-Step Reproduction

### 1. Environment Setup

```bash
# Clone and enter repo
git clone https://github.com/ranajahanzaib/citywatch.git
cd citywatch

# Install exact locked dependencies
uv pip install -e .
pnpm install
```

### 2. Generate Calibrated Dataset & Run Detection

```bash
# Seed 42 is pinned for all synthetic signals
PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py pipeline --profile demo --records 8000
```

### 3. Run Benchmark Suite

```bash
PYTHONPATH=python:apps/api .venv/bin/python experiments/run_evaluation.py
```

### 4. Verify Snapshot Manifest

Inspect `data/manifests/latest_snapshot.json` to confirm:

- Hash integrity of processed Parquet tables.
- Count of evaluated observations and detected anomalies.
- Execution duration and taxonomy version.
