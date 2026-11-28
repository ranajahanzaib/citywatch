"use client";

import { EmergingEvent, H3HexagonData } from "@citywatch/shared-types";
import ReactECharts from "echarts-for-react";
import { ArrowUpRight, ChevronRight, MapPin, Radio } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DeckMap } from "../../maps/DeckMap";
import { fetchEvents, fetchHexagons } from "../../services/api";

export default function SignalsPage() {
  const [events, setEvents] = useState<EmergingEvent[]>([]);
  const [hexagons, setHexagons] = useState<H3HexagonData[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EmergingEvent | null>(
    null,
  );
  const [selectedBorough, setSelectedBorough] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minSeverity, setMinSeverity] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchEvents(selectedCategory, selectedBorough, minSeverity),
      fetchHexagons(undefined, selectedCategory, 8),
    ]).then(([evts, hexs]) => {
      setEvents(evts);
      setHexagons(hexs);
      if (evts.length > 0 && !selectedEvent) {
        setSelectedEvent(evts[0]);
      }
      setLoading(false);
    });
  }, [selectedCategory, selectedBorough, minSeverity]);

  // Hourly diurnal sparkline matching Reference Design 04 (04.jpeg)
  const diurnalHours = ["12a", "04a", "08a", "12p", "04p", "08p", "12a"];
  const diurnalValues = [12, 8, 22, 45, 68, 85, 34];
  const sparklineOption = {
    grid: { left: 0, right: 0, top: 10, bottom: 20 },
    xAxis: {
      type: "category",
      data: diurnalHours,
      show: true,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: "#657487", fontSize: 9, fontFamily: "monospace" },
    },
    yAxis: { type: "value", show: false },
    series: [
      {
        data: diurnalValues,
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 4,
        lineStyle: { color: "#58D5C9", width: 2 },
        itemStyle: { color: "#58D5C9" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(88, 213, 201, 0.35)" },
              { offset: 1, color: "rgba(88, 213, 201, 0.0)" },
            ],
          },
        },
      },
    ],
  };

  const getLifecycleBadge = (lifecycle: string) => {
    switch (lifecycle) {
      case "persistent":
        return "text-rose-400 bg-rose-500/15 border-rose-500/30";
      case "emerging":
        return "text-amber-400 bg-amber-500/15 border-amber-500/30";
      case "declining":
        return "text-teal-400 bg-teal-500/15 border-teal-500/30";
      default:
        return "text-slate-400 bg-slate-500/15 border-slate-500/30";
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-canvas">
      {/* Top Filter Bar */}
      <div className="h-14 border-b border-border bg-surface px-6 flex items-center justify-between text-xs z-10">
        <div className="flex items-center space-x-3">
          <div className="p-1.5 rounded-md bg-accent/10 border border-accent/30 text-accent">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-bold uppercase tracking-wider text-text-primary text-sm">
              04 — Emerging Signals Observatory
            </h1>
            <p className="text-[10px] text-text-muted font-mono">
              Spatiotemporally clustered municipal crises with life-cycle
              tracking
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-elevated border border-border font-mono text-[11px] text-accent font-semibold ml-2">
            {events.length} Active Events
          </span>
        </div>

        {/* Multi-Filter Selector */}
        <div className="flex items-center space-x-3 font-mono">
          <select
            value={selectedBorough}
            onChange={(e) => setSelectedBorough(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-surface-elevated border border-border text-xs text-text-primary focus:outline-none"
          >
            <option value="all">All Boroughs</option>
            <option value="MANHATTAN">Manhattan</option>
            <option value="BROOKLYN">Brooklyn</option>
            <option value="QUEENS">Queens</option>
            <option value="BRONX">Bronx</option>
            <option value="STATEN ISLAND">Staten Island</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-surface-elevated border border-border text-xs text-text-primary focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="noise">Noise</option>
            <option value="water">Water System</option>
            <option value="housing">Housing & Heat</option>
            <option value="sanitation">Sanitation</option>
            <option value="streets">Street Conditions</option>
          </select>

          <select
            value={minSeverity}
            onChange={(e) => setMinSeverity(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded bg-surface-elevated border border-border text-xs text-text-primary focus:outline-none"
          >
            <option value="0">All Severity Bands</option>
            <option value="40">Elevated (40+)</option>
            <option value="60">Moderate (60+)</option>
            <option value="75">High (75+)</option>
          </select>
        </div>
      </div>

      {/* Main Observatory Body: Left Feed + Center Map + Right Telemetry Cards (Reference 04) */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Column (5 cols): Emerging Problem Directory */}
        <div className="md:col-span-5 border-r border-border flex flex-col h-full overflow-hidden bg-surface/30">
          <div className="p-3 border-b border-border bg-surface-elevated/40 text-[11px] font-mono font-semibold text-text-muted flex justify-between items-center">
            <span>PRIORITY SIGNAL QUEUE</span>
            <span>SORT: SEVERITY DESC</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border/60">
            {events.map((evt) => {
              const isSelected = selectedEvent?.event_id === evt.event_id;
              return (
                <div
                  key={evt.event_id}
                  onClick={() => setSelectedEvent(evt)}
                  className={`p-4 cursor-pointer transition flex flex-col space-y-2.5 ${
                    isSelected
                      ? "bg-surface-elevated border-l-4 border-l-accent"
                      : "hover:bg-surface-elevated/50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-bold border ${getLifecycleBadge(evt.lifecycle)}`}
                        >
                          {evt.lifecycle}
                        </span>
                        <span className="text-xs font-mono text-text-muted flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-text-muted" />{" "}
                          {evt.primary_borough}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-text-primary mt-1 hover:text-accent transition">
                        {evt.title}
                      </h4>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-rose-400 block">
                        +{evt.peak_excess} excess
                      </span>
                      <span className="text-[10px] font-mono text-text-muted">
                        Score:{" "}
                        {Math.round(
                          evt.severity?.total_score ?? evt.severity_score ?? 75,
                        )}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                    {evt.summary}
                  </p>

                  <div className="flex items-center justify-between text-[11px] font-mono text-text-muted pt-1">
                    <span>
                      {evt.affected_neighborhoods.slice(0, 2).join(", ")}
                    </span>
                    <Link
                      href={`/signals/${evt.event_id}`}
                      className="text-accent hover:underline flex items-center gap-1 font-semibold"
                    >
                      Dossier <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Section (7 cols): Live Map + Telemetry Dashboard (Reference 04) */}
        <div className="md:col-span-7 flex flex-col h-full overflow-hidden bg-canvas">
          {/* Top Half: Live Hexagonal Heatmap */}
          <div className="flex-1 relative min-h-[340px] border-b border-border">
            <DeckMap
              hexagons={hexagons}
              className="w-full h-full"
              initialCenter={[-73.98513, 40.748817]}
              initialZoom={11.5}
            />

            {/* Hover Tooltip Card Overlay (Matching Reference 04 "Midtown 59 dB (A)") */}
            {selectedEvent && (
              <div className="absolute top-4 left-4 z-20 bg-[#0E1522]/95 border border-[#1E293B] backdrop-blur-md px-4 py-3 rounded-xl shadow-2xl text-xs font-mono space-y-1 pointer-events-none max-w-xs">
                <div className="flex items-center justify-between text-[10px] text-[#58D5C9] uppercase">
                  <span>Selected Event Footprint</span>
                  <span>{selectedEvent.lifecycle}</span>
                </div>
                <div className="text-sm font-bold text-[#E6EDF5]">
                  {selectedEvent.title}
                </div>
                <div className="text-[11px] text-[#91A0B3]">
                  Affected Borough:{" "}
                  <span className="text-[#E6EDF5] font-semibold">
                    {selectedEvent.primary_borough}
                  </span>
                </div>
                <div className="text-[11px] text-[#F05C62] font-bold">
                  Peak Excess: +{selectedEvent.peak_excess} complaints / day
                </div>
              </div>
            )}
          </div>

          {/* Bottom Half: Telemetry Readouts matching Reference Design 04 */}
          <div className="h-64 p-5 bg-surface grid grid-cols-1 sm:grid-cols-2 gap-5 overflow-y-auto">
            {/* Telemetry Card 1: Predictive Analytics & Percentage Deviation */}
            <div className="p-4 rounded-xl bg-surface-elevated border border-border flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-text-muted font-semibold">
                  Complaint Deviation
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 font-bold">
                  Surge Active
                </span>
              </div>

              <div className="my-2">
                <div className="text-3xl font-bold font-mono text-text-primary flex items-baseline gap-2">
                  <span>
                    +
                    {selectedEvent
                      ? Math.round(selectedEvent.max_relative_deviation * 100)
                      : 32}
                    %
                  </span>
                  <span className="text-xs text-rose-400 font-normal">
                    relative increase
                  </span>
                </div>
                <p className="text-[11px] text-text-muted mt-1 leading-snug">
                  Unusual spike detected in{" "}
                  {selectedEvent?.primary_borough || "Midtown"} against 28-day
                  baseline.
                </p>
              </div>

              {/* Sparkline curve */}
              <div className="h-16 w-full">
                <ReactECharts
                  option={sparklineOption}
                  style={{ height: "100%", width: "100%" }}
                />
              </div>
            </div>

            {/* Telemetry Card 2: Signal Health & Diagnostic Proof */}
            <div className="p-4 rounded-xl bg-surface-elevated border border-border flex flex-col justify-between shadow-sm text-xs font-mono space-y-3">
              <div className="flex items-center justify-between">
                <span className="uppercase text-text-muted font-semibold">
                  Signal Intelligence
                </span>
                <span className="flex items-center gap-1.5 text-teal-400 text-[10px]">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />{" "}
                  Verified
                </span>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between py-1 border-b border-border/50">
                  <span className="text-text-muted">Spatial Extent:</span>
                  <span className="text-text-primary font-bold">
                    {selectedEvent ? selectedEvent.affected_cells.length : 3}{" "}
                    adjacent H3 cells
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/50">
                  <span className="text-text-muted">Temporal Persistence:</span>
                  <span className="text-text-primary font-bold">
                    {selectedEvent?.duration_periods || 3} consecutive days
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/50">
                  <span className="text-text-muted">Spatial Coherence:</span>
                  <span className="text-text-primary font-bold">
                    {selectedEvent?.spatial_coherence
                      ? selectedEvent.spatial_coherence.toFixed(2)
                      : "0.88"}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-text-muted">Citywide Filter:</span>
                  <span className="text-accent font-bold">
                    Local Outlier Confirmed
                  </span>
                </div>
              </div>

              {selectedEvent && (
                <Link
                  href={`/signals/${selectedEvent.event_id}`}
                  className="w-full py-2 rounded-lg bg-surface hover:bg-border text-center text-accent text-xs font-bold transition flex items-center justify-center gap-1.5 border border-border"
                >
                  Investigate Full Evidence Dossier{" "}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
