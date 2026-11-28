"""FastAPI schemas for request and response models."""

from typing import Any, Literal

from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    version: str
    timestamp: str

class CityOverviewResponse(BaseModel):
    city_id: str
    name: str
    state: str
    total_complaints_30d: int
    active_anomalies_count: int
    active_events_count: int
    top_categories: list[dict[str, Any]]
    recent_trend: list[dict[str, Any]]

class HexagonFeature(BaseModel):
    h3_index: str
    resolution: int
    latitude: float
    longitude: float
    observed_count: float
    expected_count: float
    excess_count: float
    relative_deviation: float
    robust_z: float
    is_anomaly: bool
    severity_score: float
    severity_band: str
    category_id: str

class HexagonMapResponse(BaseModel):
    date: str
    category_id: str
    resolution: int
    hexagons: list[HexagonFeature]
    total_cells: int
    anomalous_cells: int

class CompareRequest(BaseModel):
    entity_type: Literal["neighborhood", "category", "borough"]
    entity_ids: list[str]
    metric: Literal["observed", "expected", "excess", "relative_deviation", "severity"] = "observed"
    days: int = 30

class CompareResponse(BaseModel):
    entities: list[dict[str, Any]]
    series: list[dict[str, Any]]

class LaboratoryJobRequest(BaseModel):
    category_id: str
    entity_id: str
    baseline_method: str = "robust_rolling"
    z_threshold: float = 2.5
    min_excess: float = 3.0
    trailing_days: int = 28

class LaboratoryJobResponse(BaseModel):
    job_id: str
    category_id: str
    entity_id: str
    parameters: dict[str, Any]
    total_observations: int
    anomalies_detected: int
    false_alert_rate: float
    detection_delay_days: float
    results: list[dict[str, Any]]
