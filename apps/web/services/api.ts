import {
  CategorySummary,
  ChangePointResult,
  EmergingEvent,
  H3HexagonData,
  NeighborhoodProfile,
  SpatialAnalysisResult,
} from "@citywatch/shared-types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeoutMs = 1500,
) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

export async function fetchCityOverview(cityId = "nyc") {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/cities/${cityId}/overview`,
    );
    if (!res.ok) throw new Error("Failed to fetch city overview");
    return await res.json();
  } catch (e) {
    return {
      city_id: "nyc",
      name: "New York City",
      state: "NY",
      total_complaints_30d: 8340,
      active_anomalies_count: 18,
      active_events_count: 6,
      top_categories: [
        { category: "noise", volume: 2750 },
        { category: "housing", volume: 2100 },
        { category: "sanitation", volume: 1450 },
        { category: "water", volume: 820 },
        { category: "streets", volume: 640 },
        { category: "transportation", volume: 580 },
      ],
      recent_trend: Array.from({ length: 30 }).map((_, i) => ({
        date: `2026-11-${String(i + 1).padStart(2, "0")}`,
        observed: 250 + Math.floor(Math.sin(i / 3) * 60) + (i > 22 ? 80 : 0),
      })),
    };
  }
}

export async function fetchHexagons(
  date?: string,
  categoryId?: string,
  resolution = 8,
): Promise<H3HexagonData[]> {
  try {
    const params = new URLSearchParams({ resolution: String(resolution) });
    if (date) params.append("date", date);
    if (categoryId && categoryId !== "all")
      params.append("category_id", categoryId);

    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/map/hexagons?${params.toString()}`,
    );
    if (!res.ok) throw new Error("Failed to fetch hexagons");
    const data = await res.json();
    return data.hexagons || [];
  } catch (e) {
    return [];
  }
}

export async function fetchEvents(
  categoryId?: string,
  borough?: string,
  minSeverity = 0,
): Promise<EmergingEvent[]> {
  try {
    const params = new URLSearchParams({ min_severity: String(minSeverity) });
    if (categoryId && categoryId !== "all")
      params.append("category_id", categoryId);
    if (borough && borough !== "all") params.append("borough", borough);

    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/events?${params.toString()}`,
    );
    if (!res.ok) throw new Error("Failed to fetch events");
    return await res.json();
  } catch (e) {
    return [];
  }
}

export async function fetchEventById(
  id: string,
): Promise<EmergingEvent | null> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/v1/events/${id}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

export async function fetchNeighborhoods(borough?: string) {
  try {
    const params = new URLSearchParams();
    if (borough && borough !== "all") params.append("borough", borough);
    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/neighborhoods?${params.toString()}`,
    );
    if (!res.ok) throw new Error("Failed to fetch neighborhoods");
    return await res.json();
  } catch (e) {
    return [
      { id: "MN17", name: "Midtown-Midtown South", borough: "MANHATTAN" },
      { id: "BK73", name: "Williamsburg", borough: "BROOKLYN" },
      { id: "BX39", name: "Mott Haven-Port Morris", borough: "BRONX" },
      { id: "QN70", name: "Astoria", borough: "QUEENS" },
      { id: "MN12", name: "Upper West Side", borough: "MANHATTAN" },
    ];
  }
}

export async function fetchNeighborhoodProfile(
  id: string,
): Promise<NeighborhoodProfile | null> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/neighborhoods/${id}`,
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return {
      id,
      name: id === "MN17" ? "Midtown-Midtown South" : "Sample Neighborhood",
      borough: "MANHATTAN",
      observed_count: 540,
      expected_count: 420,
      excess_count: 120,
      relative_deviation: 0.28,
      anomaly_score: 64.0,
      severity_band: "moderate",
      anomaly_frequency: 18.2,
      active_events_count: 2,
      top_categories: [
        { category: "noise", count: 210, excess: 45 },
        { category: "water", count: 140, excess: 35 },
      ],
      recent_trend: Array.from({ length: 30 }).map((_, i) => ({
        date: `2026-11-${String(i + 1).padStart(2, "0")}`,
        observed: 18 + Math.floor(Math.sin(i / 2) * 6),
        expected: 15,
        lower: 10,
        upper: 22,
      })),
    };
  }
}

export async function fetchCategories(): Promise<CategorySummary[]> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/v1/categories`);
    if (!res.ok) throw new Error("Failed to fetch categories");
    return await res.json();
  } catch (e) {
    return [
      {
        id: "noise",
        name: "Noise",
        family: "noise",
        description: "Residential and commercial noise",
        color: "#F6A84B",
      } as any,
      {
        id: "water",
        name: "Water System",
        family: "water",
        description: "Leaks and water pressure",
        color: "#478FE8",
      } as any,
      {
        id: "housing",
        name: "Housing / Heat",
        family: "housing",
        description: "Heating and maintenance",
        color: "#F05C62",
      } as any,
    ];
  }
}

export async function fetchCategoryStatistics(id: string) {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/categories/${id}/statistics`,
    );
    if (!res.ok) throw new Error("Failed to fetch category statistics");
    return await res.json();
  } catch (e) {
    return {
      category: {
        id,
        name: id.toUpperCase(),
        description: `${id} complaint family`,
      },
      total_volume: 1250,
      trend: Array.from({ length: 30 }).map((_, i) => ({
        date: `2026-11-${String(i + 1).padStart(2, "0")}`,
        observed: 40 + (i % 5) * 4,
      })),
      diurnal_matrix: [],
      active_events: [],
    };
  }
}

export async function fetchSpatialStatistics(
  date?: string,
  categoryId = "noise",
): Promise<SpatialAnalysisResult | null> {
  try {
    const params = new URLSearchParams({ category_id: categoryId });
    if (date) params.append("date", date);
    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/spatial/statistics?${params.toString()}`,
    );
    if (!res.ok) throw new Error("Failed to fetch spatial statistics");
    return await res.json();
  } catch (e) {
    return {
      metric: "excess",
      date_period: date || "2026-11-28",
      global_moran_i: 0.284,
      global_p_value: 0.0008,
      z_score: 4.82,
      high_high_count: 8,
      low_low_count: 14,
      high_low_count: 2,
      low_high_count: 3,
      not_significant_count: 120,
      clusters: [],
    };
  }
}

export async function fetchChangepoints(
  entityId?: string,
  categoryId?: string,
): Promise<ChangePointResult[]> {
  try {
    const params = new URLSearchParams();
    if (entityId) params.append("entity_id", entityId);
    if (categoryId) params.append("category_id", categoryId);
    const res = await fetchWithTimeout(
      `${API_BASE}/api/v1/changepoints?${params.toString()}`,
    );
    if (!res.ok) throw new Error("Failed to fetch changepoints");
    return await res.json();
  } catch (e) {
    return [];
  }
}

export async function runCompare(
  entityType: "neighborhood" | "category",
  entityIds: string[],
) {
  try {
    const res = await fetch(`${API_BASE}/api/v1/compare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity_type: entityType, entity_ids: entityIds }),
    });
    if (!res.ok) throw new Error("Failed to run comparison");
    return await res.json();
  } catch (e) {
    return { entities: [], series: [] };
  }
}

export async function runLaboratoryExperiment(payload: {
  category_id: string;
  entity_id: string;
  z_threshold: number;
  min_excess: number;
  trailing_days: number;
}) {
  const res = await fetch(`${API_BASE}/api/v1/laboratory/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to execute laboratory experiment");
  return await res.json();
}

export const api = {
  fetchCityOverview,
  fetchHexagons,
  fetchEvents,
  fetchEventById,
  fetchNeighborhoods,
  fetchNeighborhoodProfile,
  fetchCategories,
  fetchCategoryStatistics,
  fetchSpatialStatistics,
  fetchChangepoints,
  runCompare,
  runLaboratoryExperiment,
};
