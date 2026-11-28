.PHONY: setup demo dev dev-api dev-web ingest process detect evaluate pipeline test test-python test-web lint build deploy docker-up docker-down clean help

help:
	@echo "CityWatch — Urban Intelligence & Geospatial Anomaly Detection Platform"
	@echo ""
	@echo "Usage:"
	@echo "  make setup       Install Python (uv) and Web (pnpm) dependencies"
	@echo "  make demo        Ingest calibrated demo data and run end-to-end pipeline"
	@echo "  make dev         Start both FastAPI backend and Next.js frontend concurrently"
	@echo "  make dev-api     Start FastAPI backend with hot-reload (:8000)"
	@echo "  make dev-web     Start Next.js frontend (:3000)"
	@echo "  make ingest      Ingest raw municipal data"
	@echo "  make process     Normalize records and generate multi-scale aggregates"
	@echo "  make detect      Fit baselines, detect anomalies, and cluster events"
	@echo "  make evaluate    Run scientific benchmarks and backtest evaluation"
	@echo "  make pipeline    Execute end-to-end detection and clustering pipeline"
	@echo "  make test        Run all Python and frontend test suites"
	@echo "  make lint        Check Python and frontend formatting"
	@echo "  make build       Build production artifacts"
	@echo "  make deploy      Build and verify containerized deployment images"
	@echo "  make docker-up   Start system via Docker Compose"
	@echo "  make docker-down Stop running containers"

setup:
	uv venv --python 3.12
	uv pip install -e . "pytest>=8.3.0" "ruff>=0.7.0"
	pnpm install

demo:
	PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py pipeline --profile demo --records 8000

ingest:
	PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py ingest --records 10000

process:
	PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py process

detect:
	PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py detect

evaluate:
	PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py evaluate

pipeline:
	PYTHONPATH=python:apps/api .venv/bin/python python/citywatch/cli.py pipeline

dev-api:
	PYTHONPATH=python:apps/api .venv/bin/uvicorn citywatch_api.main:app --reload --port 8000

dev-web:
	pnpm --filter @citywatch/web dev

dev:
	make -j 2 dev-api dev-web

test-python:
	PYTHONPATH=python:apps/api .venv/bin/pytest tests/

test-web:
	pnpm --filter @citywatch/web test

test: test-python test-web

lint:
	.venv/bin/ruff check .
	pnpm --filter @citywatch/web lint

build:
	pnpm --filter @citywatch/shared-types build
	pnpm --filter @citywatch/web build

deploy: build
	docker compose build

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down
