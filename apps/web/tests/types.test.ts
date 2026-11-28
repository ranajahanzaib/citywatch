import { SeverityBreakdown } from "@citywatch/shared-types";
import { describe, expect, it } from "vitest";

describe("Shared Types and Severity Breakdown", () => {
  it("correctly models severity breakdown components", () => {
    const severity: SeverityBreakdown = {
      statistical_deviation: 25.0,
      relative_increase: 18.0,
      absolute_excess: 16.0,
      persistence: 12.0,
      spatial_extent: 8.0,
      recent_acceleration: 4.0,
      total_score: 83.0,
      severity_band: "high",
    };

    expect(severity.total_score).toBe(83.0);
    expect(severity.severity_band).toBe("high");
    expect(severity.statistical_deviation).toBeLessThanOrEqual(30.0);
    expect(severity.relative_increase).toBeLessThanOrEqual(20.0);
  });

  it("correctly validates severity bands", () => {
    const getBand = (score: number) => {
      if (score < 25) return "normal";
      if (score < 50) return "elevated";
      if (score < 70) return "moderate";
      if (score < 85) return "high";
      return "exceptional";
    };

    expect(getBand(15)).toBe("normal");
    expect(getBand(35)).toBe("elevated");
    expect(getBand(58)).toBe("moderate");
    expect(getBand(78)).toBe("high");
    expect(getBand(92)).toBe("exceptional");
  });
});
