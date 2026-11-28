# Contributing to CityWatch

We welcome contributions to CityWatch from data scientists, geospatial engineers, urban researchers, and full-stack developers.

## Development Workflow

1. **Prerequisites**:
   - Python 3.12+ with `uv`
   - Node.js 20+ with `pnpm`
   - Docker and Docker Compose

2. **Local Setup**:

   ```bash
   make setup
   make demo
   make dev
   ```

3. **Code Style & Verification**:
   - Python: Ruff formatting and linting (`ruff check .`, `ruff format .`)
   - TypeScript: ESLint and Next.js lint (`pnpm lint`)
   - Testing: Run all unit and integration tests before submitting PRs (`make test`)

4. **Adding New Cities**:
   - Define city geographic envelope and time zone in `configs/cities/{city_id}.json`.
   - Provide category taxonomy mapping in `configs/categories/{city_id}_311.json`.
   - Implement source data adapter conforming to `DataNormalizer` interface.
