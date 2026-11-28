# Deployment & Operations

## 1. Local Development

```bash
# 1. Install dependencies
make setup

# 2. Ingest demo data and run pipeline
make demo

# 3. Start local development servers
make dev
# API runs at http://localhost:8000
# Web runs at http://localhost:3000
```

## 2. Docker Compose Production Deployment

```bash
# Build and run containers
docker compose up --build -d

# Check health
curl http://localhost:8000/api/v1/health
```

## 3. Automated Pipelines

```bash
# Run detection pipeline on fresh batch
make pipeline
```
