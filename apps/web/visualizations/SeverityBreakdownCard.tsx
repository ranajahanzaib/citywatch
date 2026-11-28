"use client";

import { SeverityBreakdown } from "@citywatch/shared-types";

interface SeverityBreakdownCardProps {
  severity: SeverityBreakdown;
  className?: string;
}

export function SeverityBreakdownCard({
  severity,
  className = "",
}: SeverityBreakdownCardProps) {
  const components = [
    {
      name: "Statistical Deviation",
      weight: "30%",
      score: severity.statistical_deviation,
      max: 30,
      color: "bg-deviation-positive",
    },
    {
      name: "Relative Increase",
      weight: "20%",
      score: severity.relative_increase,
      max: 20,
      color: "bg-accent",
    },
    {
      name: "Absolute Excess",
      weight: "20%",
      score: severity.absolute_excess,
      max: 20,
      color: "bg-amber-500",
    },
    {
      name: "Signal Persistence",
      weight: "15%",
      score: severity.persistence,
      max: 15,
      color: "bg-purple-500",
    },
    {
      name: "Spatial Coherence",
      weight: "10%",
      score: severity.spatial_extent,
      max: 10,
      color: "bg-blue-500",
    },
    {
      name: "Recent Acceleration",
      weight: "5%",
      score: severity.recent_acceleration,
      max: 5,
      color: "bg-rose-500",
    },
  ];

  const getBandBadge = (band: string) => {
    switch (band.toLowerCase()) {
      case "exceptional":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "high":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "moderate":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "elevated":
        return "bg-teal-500/20 text-teal-400 border-teal-500/30";
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  return (
    <div
      className={`p-4 rounded-lg bg-surface border border-border ${className}`}
    >
      {/* Header with Score and Band */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
        <div>
          <div className="text-[10px] uppercase font-mono tracking-wider text-text-muted">
            Severity Index
          </div>
          <div className="text-2xl font-bold font-mono text-text-primary">
            {severity.total_score.toFixed(1)}{" "}
            <span className="text-xs text-text-muted font-normal">/ 100</span>
          </div>
        </div>
        <div
          className={`px-2.5 py-1 rounded text-xs font-semibold uppercase tracking-wider border ${getBandBadge(severity.severity_band)}`}
        >
          {severity.severity_band}
        </div>
      </div>

      {/* 6 Sub-components breakdown */}
      <div className="space-y-3">
        {components.map((comp) => {
          const pct = Math.min((comp.score / comp.max) * 100, 100);
          return (
            <div key={comp.name} className="text-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-text-secondary">
                  {comp.name}{" "}
                  <span className="text-text-muted text-[10px]">
                    ({comp.weight})
                  </span>
                </span>
                <span className="font-mono text-text-primary">
                  {comp.score.toFixed(1)} / {comp.max}
                </span>
              </div>
              <div className="h-1.5 w-full bg-surface-elevated rounded-full overflow-hidden border border-border/50">
                <div
                  className={`h-full ${comp.color} rounded-full transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
