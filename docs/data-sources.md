# Data Sources & Ingestion

## 1. Primary Source: NYC 311 Service Requests

- **Source Portal:** [NYC Open Data](https://data.cityofnewyork.us)
- **Dataset Identifier:** `erm2-nwe9` (2020–present)
- **Historical Archive:** `76ig-c548` (2010–2019)
- **API Endpoint:** `https://data.cityofnewyork.us/resource/erm2-nwe9.json`
- **Update Frequency:** Daily publication
- **License:** Open Data Terms of Use (Public Domain equivalent)

## 2. Ingestion Engine Architecture

The ingestion client (`citywatch.ingestion.socrata.SocrataClient`) features:

- Deterministic pagination using `$limit`, `$offset`, and `$order=created_date DESC`.
- Configurable retry policies with exponential backoff on HTTP 429 (Rate Limit) and 5xx errors.
- Timezone normalization: timestamps are interpreted in local civil time (`America/New_York`) and converted to UTC.
- Fallback profile: for offline execution, `citywatch.ingestion.fixtures` provides calibrated demonstration datasets labeled explicitly as `[SYNTHETIC DEMONSTRATION DATA]`.

## 3. Geographic Boundaries

- **2020 Neighborhood Tabulation Areas (NTA):** `9nt8-h7nd`
- **Borough Boundaries:** NYC Department of City Planning
