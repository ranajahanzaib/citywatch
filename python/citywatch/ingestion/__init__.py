"""Ingestion package."""
from citywatch.ingestion.fixtures import generate_synthetic_demo_records, ingest_demo_dataset
from citywatch.ingestion.socrata import SocrataClient

__all__ = ["SocrataClient", "generate_synthetic_demo_records", "ingest_demo_dataset"]
