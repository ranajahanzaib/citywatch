"""Command Line Interface for CityWatch."""

import argparse
import json

from citywatch.config import DATA_DIR
from citywatch.pipelines.runner import PipelineRunner


def main():
    parser = argparse.ArgumentParser(description="CityWatch CLI - Urban Anomaly Detection Platform")
    subparsers = parser.add_subparsers(dest="command", help="Available subcommands")

    # Pipeline command
    pipeline_parser = subparsers.add_parser("pipeline", help="Run end-to-end data pipeline")
    pipeline_parser.add_argument("--profile", choices=["demo", "research", "full"], default="demo", help="Processing profile")
    pipeline_parser.add_argument("--records", type=int, default=15000, help="Number of records for demo profile")
    pipeline_parser.add_argument("--city", default="nyc", help="Target city identifier")

    # Ingest command
    ingest_parser = subparsers.add_parser("ingest", help="Ingest raw municipal data")
    ingest_parser.add_argument("--records", type=int, default=15000, help="Max records to ingest")
    ingest_parser.add_argument("--city", default="nyc", help="Target city identifier")

    # Process command
    process_parser = subparsers.add_parser("process", help="Normalize and aggregate raw records")
    process_parser.add_argument("--city", default="nyc", help="Target city identifier")

    # Detect command
    detect_parser = subparsers.add_parser("detect", help="Run baseline fitting, anomaly detection and clustering")
    detect_parser.add_argument("--city", default="nyc", help="Target city identifier")

    # Evaluate command
    subparsers.add_parser("evaluate", help="Execute scientific benchmarks and evaluation suite")

    # Status command
    subparsers.add_parser("status", help="Inspect latest snapshot status")

    args = parser.parse_args()

    city = getattr(args, "city", "nyc")
    runner = PipelineRunner(city_id=city)

    if args.command in ("pipeline", None):
        records = getattr(args, "records", 15000)
        manifest = runner.run_demo_pipeline(num_records=records)
        print("\n--- Pipeline Execution Summary ---")
        print(json.dumps(manifest, indent=2))
    elif args.command == "ingest":
        records = getattr(args, "records", 15000)
        raw_file = runner.ingest(num_records=records)
        print(f"Ingested raw dataset to: {raw_file}")
    elif args.command == "process":
        tables = runner.process()
        print(f"Aggregated {len(tables)} tables into data/aggregates/")
    elif args.command == "detect":
        runner.detect()
        manifest = runner.publish_snapshot_manifest()
        print("\n--- Anomaly Detection & Clustering Complete ---")
        print(json.dumps(manifest, indent=2))
    elif args.command == "evaluate":
        from experiments.run_evaluation import run_benchmarks
        run_benchmarks()
    elif args.command == "status":
        manifest_file = DATA_DIR / "manifests" / "latest_snapshot.json"
        if manifest_file.exists():
            with open(manifest_file, "r") as f:
                print(f.read())
        else:
            print("No active snapshot found. Run `citywatch pipeline` first.")
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
