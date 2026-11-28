"""Pydantic data models for CityWatch."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class RawServiceRequest(BaseModel):
    unique_key: str
    created_date: str
    closed_date: str | None = None
    agency: str | None = None
    complaint_type: str | None = None
    descriptor: str | None = None
    location_type: str | None = None
    incident_zip: str | None = None
    incident_address: str | None = None
    city: str | None = None
    borough: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    status: str | None = None
    community_board: str | None = None

class NormalizedServiceRequest(BaseModel):
    request_id: str
    city_id: str = "nyc"
    source_dataset: str = "erm2-nwe9"
    created_at_utc: datetime
    created_at_local: datetime
    closed_at_utc: datetime | None = None
    calendar_date: str  # YYYY-MM-DD
    hour_of_day: int    # 0-23
    day_of_week: int    # 0-6 (0=Mon)
    agency: str
    raw_category: str
    raw_descriptor: str
    normalized_category: str
    latitude: float | None = None
    longitude: float | None = None
    has_valid_coords: bool = False
    borough: str | None = None
    neighborhood_id: str | None = None
    h3_res6: str | None = None
    h3_res7: str | None = None
    h3_res8: str | None = None
    h3_res9: str | None = None
    status: str
    quality_flags: list[str] = Field(default_factory=list)
    ingested_at: datetime = Field(default_factory=datetime.utcnow)

class SeverityMetrics(BaseModel):
    statistical_deviation: float
    relative_increase: float
    absolute_excess: float
    persistence: float
    spatial_extent: float
    recent_acceleration: float
    total_score: float
    severity_band: Literal["normal", "elevated", "moderate", "high", "exceptional"]

SeverityBreakdown = SeverityMetrics

class AnomalyRecord(BaseModel):
    observation_id: str
    entity_id: str
    entity_type: Literal["h3_cell", "neighborhood", "borough", "city"]
    period_start: str
    period_end: str
    category_id: str
    observed_count: float
    expected_count: float
    excess_count: float
    relative_deviation: float
    robust_z_score: float
    p_value: float | None = None
    is_anomaly: bool
    severity: SeverityMetrics
    baseline_method: str
    uncertainty_lower: float
    uncertainty_upper: float
    sample_size: int
    data_quality: Literal["sufficient", "marginal", "insufficient"]
    explanation: str

class EmergingEventRecord(BaseModel):
    event_id: str
    title: str
    category_id: str
    category_name: str
    primary_borough: str
    affected_cells: list[str]
    affected_neighborhoods: list[str]
    first_observed_date: str
    first_detection_date: str
    latest_observation_date: str
    lifecycle: Literal["candidate", "emerging", "persistent", "declining", "returned_to_baseline"]
    severity: SeverityMetrics
    peak_excess: float
    total_excess: float
    max_relative_deviation: float
    duration_periods: int
    spatial_coherence: float
    detection_methods: list[str]
    explanation: str
    summary: str
    data_sufficiency: Literal["high", "medium", "low"]
