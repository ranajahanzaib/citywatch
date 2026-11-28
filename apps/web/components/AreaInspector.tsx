"use client";

import { Compass, Pin, X } from "lucide-react";
import { useExplorerStore } from "../stores/useExplorerStore";
import { SeverityBreakdownCard } from "../visualizations/SeverityBreakdownCard";
import { TimeSeriesChart } from "../visualizations/TimeSeriesChart";

export function AreaInspector() {
  const {
    selectedHexagon,
    setSelectedHexagon,
    togglePinHexagon,
    pinnedHexagons,
  } = useExplorerStore();

  if (!selectedHexagon) {
    return (
      <aside className="w-80 border-l border-border bg-surface flex flex-col items-center justify-center p-6 text-center text-text-muted">
        <Compass className="w-8 h-8 mb-3 text-accent/50 animate-pulse" />
        <h4 className="font-semibold text-sm text-text-secondary mb-1">
          Area Inspector
        </h4>
        <p className="text-xs max-w-[200px]">
          Select any H3 geographic hexagon on the map to inspect expected
          baselines, excess deviations, and statistical evidence.
        </p>
      </aside>
    );
  }

  const isPinned = pinnedHexagons.some(
    (h) => h.h3_index === selectedHexagon.h3_index,
  );

  // Generate trend line for this cell
  const trendData = Array.from({ length: 14 }).map((_, i) => {
    const d = `11-${String(15 + i).padStart(2, "0")}`;
    const exp = selectedHexagon.expected_count;
    const obs =
      i === 13
        ? selectedHexagon.observed_count
        : Math.max(0, exp + Math.sin(i) * 2);
    return {
      date: d,
      observed: obs,
      expected: exp,
      upper: exp * 1.8,
      lower: Math.max(0, exp * 0.4),
    };
  });

  return (
    <aside className="w-96 border-l border-border bg-surface flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between sticky top-0 bg-surface/95 backdrop-blur z-10">
        <div>
          <span className="text-[10px] font-mono text-text-muted uppercase">
            H3 Index Res {selectedHexagon.resolution}
          </span>
          <h3 className="font-mono font-bold text-sm text-text-primary">
            {selectedHexagon.h3_index}
          </h3>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => togglePinHexagon(selectedHexagon)}
            className={`p-1.5 rounded hover:bg-surface-elevated transition ${
              isPinned
                ? "text-accent"
                : "text-text-muted hover:text-text-primary"
            }`}
            title={isPinned ? "Unpin location" : "Pin location for comparison"}
          >
            <Pin className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSelectedHexagon(null)}
            className="p-1.5 rounded hover:bg-surface-elevated text-text-muted hover:text-text-primary transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-5 text-xs">
        {/* Core Statistical Metrics */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded bg-surface-elevated border border-border/60">
            <span className="text-[10px] text-text-muted block">Observed</span>
            <span className="font-mono font-bold text-base text-text-primary">
              {selectedHexagon.observed_count}
            </span>
          </div>
          <div className="p-2.5 rounded bg-surface-elevated border border-border/60">
            <span className="text-[10px] text-text-muted block">Expected</span>
            <span className="font-mono font-bold text-base text-accent">
              {selectedHexagon.expected_count.toFixed(1)}
            </span>
          </div>
          <div className="p-2.5 rounded bg-surface-elevated border border-border/60">
            <span className="text-[10px] text-text-muted block">Excess</span>
            <span className="font-mono font-bold text-base text-deviation-positive">
              +{selectedHexagon.excess_count.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Statistical Evidence Breakdown */}
        <div className="space-y-2">
          <h4 className="font-semibold text-text-secondary text-[11px] uppercase tracking-wider">
            Statistical Evidence
          </h4>
          <div className="p-3 rounded bg-surface-elevated border border-border/60 space-y-2 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-text-muted">Robust Z-Score:</span>
              <span className="text-text-primary font-bold">
                {selectedHexagon.robust_z.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Relative Deviation:</span>
              <span className="text-text-primary font-bold">
                +{(selectedHexagon.relative_deviation * 100).toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Anomaly State:</span>
              <span
                className={
                  selectedHexagon.is_anomaly
                    ? "text-deviation-exceptional font-bold"
                    : "text-text-muted"
                }
              >
                {selectedHexagon.is_anomaly
                  ? "TRUE (Statistically Anomalous)"
                  : "Normal Range"}
              </span>
            </div>
          </div>
        </div>

        {/* Trend Timeline */}
        <div className="space-y-2">
          <h4 className="font-semibold text-text-secondary text-[11px] uppercase tracking-wider">
            14-Day Trailing Baseline & Trend
          </h4>
          <div className="p-2 rounded bg-surface-elevated border border-border/60">
            <TimeSeriesChart data={trendData} height={180} />
          </div>
        </div>

        {/* Severity Breakdown */}
        <div className="space-y-2">
          <h4 className="font-semibold text-text-secondary text-[11px] uppercase tracking-wider">
            Severity Index Components
          </h4>
          <SeverityBreakdownCard
            severity={{
              total_score: selectedHexagon.severity_score,
              severity_band: selectedHexagon.severity_band as any,
              statistical_deviation: selectedHexagon.severity_score * 0.3,
              relative_increase: selectedHexagon.severity_score * 0.2,
              absolute_excess: selectedHexagon.severity_score * 0.2,
              persistence: selectedHexagon.severity_score * 0.15,
              spatial_extent: selectedHexagon.severity_score * 0.1,
              recent_acceleration: selectedHexagon.severity_score * 0.05,
            }}
          />
        </div>

        {/* Coordinates and Actions */}
        <div className="pt-2 border-t border-border flex items-center justify-between text-text-muted text-[11px] font-mono">
          <span>Lat: {selectedHexagon.latitude}</span>
          <span>Lon: {selectedHexagon.longitude}</span>
        </div>
      </div>
    </aside>
  );
}
