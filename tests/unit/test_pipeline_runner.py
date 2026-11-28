"""Unit and integration test for end-to-end pipeline runner."""

from pathlib import Path

from citywatch.pipelines.runner import PipelineRunner


def test_pipeline_runner_demo_execution(tmp_path: Path):
    """Verify that PipelineRunner completes full pipeline on synthetic records."""
    runner = PipelineRunner(city_id="nyc", data_dir=tmp_path)
    manifest = runner.run_demo_pipeline(num_records=100)
    assert manifest is not None
    assert manifest.get("status") == "published"
    assert manifest.get("raw_record_count") > 0
    assert manifest.get("anomalies_evaluated") > 0
    assert (tmp_path / "manifests" / "latest_snapshot.json").exists()
