import { describe, expect, it } from "vitest";
import { api } from "../services/api";

describe("API Service Client", () => {
  it("provides safe fallback city overview data", async () => {
    const overview = await api.fetchCityOverview();
    expect(overview).toBeDefined();
    expect(overview.city_id).toBe("nyc");
    expect(overview.name).toBe("New York City");
    expect(overview.active_events_count).toBeGreaterThan(0);
  });

  it("fetches categories with expected taxonomy structure", async () => {
    const categories = await api.fetchCategories();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBeGreaterThan(0);
    const first = categories[0];
    expect(first.id).toBeDefined();
    expect(first.name).toBeDefined();
  });

  it("fetches emerging events with structured attributes", async () => {
    const events = await api.fetchEvents();
    expect(Array.isArray(events)).toBe(true);
    if (events.length > 0) {
      const first = events[0];
      expect(first.event_id).toBeDefined();
      expect(first.severity_score).toBeGreaterThanOrEqual(0);
      expect(first.severity_score).toBeLessThanOrEqual(100);
    }
  });

  it("fetches spatial statistics summary", async () => {
    const stats = await api.fetchSpatialStatistics();
    if (stats) {
      expect(stats.global_moran_i).toBeDefined();
      expect(stats.global_p_value).toBeDefined();
      expect(stats.high_high_count).toBeGreaterThanOrEqual(0);
    }
  });
});
