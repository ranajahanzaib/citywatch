# Data Ingestion Engine

CityWatch implements a robust, fault-tolerant ingestion pipeline designed for high-volume municipal datasets like NYC 311 (`erm2-nwe9`).

## Architecture & Protocols

```
Socrata Open Data API (erm2-nwe9)
             │
             ▼
      SocrataClient (HTTP GET with $order=created_date ASC, $limit=5000)
             │
   ┌─────────┴─────────┐
   │ Checkpoint Cache  │ (Resumes interrupted downloads via latest timestamp)
   └─────────┬─────────┘
             │
      Deduplication Engine (Unique key + latest revision timestamp)
             │
             ▼
   Local Staging (data/raw/raw_*.json / Parquet)
```

## Resilience Features

1. **Deterministic Pagination**: Uses `$order=created_date ASC, unique_key ASC` with continuation keys to ensure exact, reproducible batch boundaries.
2. **Exponential Backoff**: Handles HTTP 429 (rate limits) and 5xx transient failures with randomized jitter ($t = \text{base} \times 2^{\text{attempt}} \pm \delta$).
3. **Overlapping Refresh Windows**: Standard incremental runs look back 72 hours to ingest late-arriving or retrospectively updated municipal tickets.
4. **Offline Demoware Fallback**: When network access is restricted or Socrata is unavailable, seamlessly generates calibrated synthetic NYC 311 service records matching historical distributions and injecting verifiable anomaly patterns.

## Execution

```bash
# Ingest live or demo data
python python/citywatch/cli.py ingest --records 15000
```
