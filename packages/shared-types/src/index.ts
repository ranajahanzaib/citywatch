export type H3Resolution = 6 | 7 | 8 | 9;

export type EventLifecycle =
  | "candidate"
  | "emerging"
  | "persistent"
  | "declining"
  | "returned_to_baseline";

export type SeverityBand =
  "normal" | "elevated" | "moderate" | "high" | "exceptional";

export type BaselineMethod =
  | "seasonal_naive"
  | "robust_rolling"
  | "seasonal_decomposition"
  | "negative_binomial"
  | "citywide_adjusted";

export type SpatialClusterType =
  "high_high" | "low_low" | "high_low" | "low_high" | "not_significant";

export interface SeverityBreakdown {
  statistical_deviation: number; // 30%
  relative_increase: number; // 20%
  absolute_excess: number; // 20%
  persistence: number; // 15%
  spatial_extent: number; // 10%
  recent_acceleration: number; // 5%
  total_score: number; // 0 - 100
  severity_band: SeverityBand;
}

export interface AnomalyObservation {
  observation_id: string;
  entity_id: string; // h3_cell or neighborhood_id
  entity_type: "h3_cell" | "neighborhood" | "borough" | "city";
  period_start: string; // ISO date
  period_end: string;
  category_id: string;
  observed_count: number;
  expected_count: number;
  excess_count: number;
  relative_deviation: number;
  robust_z_score: number;
  p_value?: number;
  is_anomaly: boolean;
  severity: SeverityBreakdown;
  baseline_method: BaselineMethod;
  uncertainty_lower: number;
  uncertainty_upper: number;
  sample_size: number;
  data_quality: "sufficient" | "marginal" | "insufficient";
  explanation: string;
}

export interface EmergingEvent {
  event_id: string;
  title: string;
  category_id: string;
  category_name: string;
  primary_borough: string;
  affected_cells: string[];
  affected_neighborhoods: string[];
  first_observed_date: string;
  first_detection_date: string;
  latest_observation_date: string;
  lifecycle: EventLifecycle;
  severity: SeverityBreakdown;
  severity_score?: number;
  peak_excess: number;
  total_excess: number;
  max_relative_deviation: number;
  duration_periods: number;
  spatial_coherence: number;
  detection_methods: string[];
  explanation: string;
  summary: string;
  data_sufficiency: "high" | "medium" | "low";
}

export interface H3HexagonData {
  h3_index: string;
  resolution: H3Resolution;
  latitude: number;
  longitude: number;
  observed_count: number;
  expected_count: number;
  excess_count: number;
  relative_deviation: number;
  robust_z: number;
  severity_score: number;
  severity_band: SeverityBand;
  is_anomaly: boolean;
  cluster_type?: SpatialClusterType;
  primary_category?: string;
  neighborhood_id?: string;
  borough?: string;
}

export interface NeighborhoodProfile {
  id: string;
  name: string;
  borough: string;
  observed_count: number;
  expected_count: number;
  excess_count: number;
  relative_deviation: number;
  anomaly_score: number;
  severity_band: SeverityBand;
  anomaly_frequency: number; // % of periods anomalous
  active_events_count: number;
  top_categories: Array<{ category: string; count: number; excess: number }>;
  recent_trend: Array<{
    date: string;
    observed: number;
    expected: number;
    lower: number;
    upper: number;
  }>;
}

export interface CategorySummary {
  id: string;
  name: string;
  family: string;
  description: string;
  total_volume_30d: number;
  expected_volume_30d: number;
  deviation_percent: number;
  active_anomalies_count: number;
  active_events_count: number;
  primary_boroughs: string[];
  seasonality_strength: number; // 0 to 1
}

export interface SpatialAnalysisResult {
  metric: string;
  date_period: string;
  global_moran_i: number;
  global_p_value: number;
  z_score: number;
  high_high_count: number;
  low_low_count: number;
  high_low_count: number;
  low_high_count: number;
  not_significant_count: number;
  clusters: Array<{
    entity_id: string;
    cluster_type: SpatialClusterType;
    local_i: number;
    p_value: number;
    value: number;
  }>;
}

export interface ChangePointResult {
  entity_id: string;
  category_id: string;
  detection_date: string;
  change_point_date: string;
  pre_change_mean: number;
  post_change_mean: number;
  magnitude: number;
  confidence: number;
  method: string;
  is_active: boolean;
}

export interface FilterState {
  dateRange: [string, string];
  categoryId: string;
  borough: string;
  resolution: H3Resolution;
  baselineMethod: BaselineMethod;
  minSeverity: number;
  layerType:
    | "volume"
    | "expected"
    | "excess"
    | "deviation"
    | "severity"
    | "clusters"
    | "events";
  is3D: boolean;
  extrusionScale: number;
}
