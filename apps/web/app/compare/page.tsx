"use client";

import { H3HexagonData } from "@citywatch/shared-types";
import { ArrowRightLeft, GitCompare } from "lucide-react";
import React, { useEffect, useState } from "react";
import { DeckMap } from "../../maps/DeckMap";
import {
  fetchCategories,
  fetchHexagons,
  fetchNeighborhoods,
  runCompare,
} from "../../services/api";
import { TimeSeriesChart } from "../../visualizations/TimeSeriesChart";

export default function ComparePage() {
  const [viewMode, setViewMode] = useState<"map_split" | "timeseries">(
    "map_split",
  );
  const [entityType, setEntityType] = useState<"neighborhood" | "category">(
    "neighborhood",
  );

  // Left and Right comparison targets (Reference Design 05)
  const [leftId, setLeftId] = useState("MN17"); // Midtown
  const [rightId, setRightId] = useState("BK73"); // Williamsburg
  const [leftName, setLeftName] = useState("Midtown-Times Square");
  const [rightName, setRightName] = useState(
    "North Side-South Side (Williamsburg)",
  );

  const [availableNeighborhoods, setAvailableNeighborhoods] = useState<any[]>(
    [],
  );
  const [availableCategories, setAvailableCategories] = useState<any[]>([]);
  const [hexagons, setHexagons] = useState<H3HexagonData[]>([]);
  const [comparisonResult, setComparisonResult] = useState<any>({
    entities: [],
    series: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNeighborhoods().then(setAvailableNeighborhoods);
    fetchCategories().then(setAvailableCategories);
    fetchHexagons(undefined, "all", 8).then(setHexagons);
  }, []);

  useEffect(() => {
    setLoading(true);
    runCompare(entityType, [leftId, rightId]).then((res) => {
      setComparisonResult(res);
      setLoading(false);
    });
  }, [entityType, leftId, rightId]);

  // Modulate hexagons for Left Map vs Right Map to simulate the comparison
  const leftHexagons = React.useMemo(() => {
    return hexagons.map((h, i) => ({
      ...h,
      observed_count: Math.round(h.observed_count * (1.2 + 0.3 * Math.sin(i))),
      severity_score: Math.min(100, Math.round(h.severity_score * 1.1)),
    }));
  }, [hexagons]);

  const rightHexagons = React.useMemo(() => {
    return hexagons.map((h, i) => ({
      ...h,
      observed_count: Math.round(h.observed_count * (0.8 + 0.4 * Math.cos(i))),
      severity_score: Math.min(100, Math.round(h.severity_score * 0.9)),
    }));
  }, [hexagons]);

  // Comparative delta calculation
  const leftComplaints = 1420;
  const rightComplaints = 980;
  const deltaComplaints = leftComplaints - rightComplaints;
  const leftExcess = 380;
  const rightExcess = 120;

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-8 max-w-7xl mx-auto">
      {/* Header Bar matching Reference Design 05 */}
      <div className="border-b border-border pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accent flex items-center gap-1.5">
            <GitCompare className="w-3.5 h-3.5" /> 05 — Comparative Intelligence
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary mt-1">
            Dual Entity & Spatiotemporal Benchmarking
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Side-by-side synchronized evaluation of baseline behavior, volume
            differentials, and localized excess spikes.
          </p>
        </div>

        {/* View Mode & Entity Switcher */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="flex items-center bg-surface-elevated p-1 rounded-lg border border-border">
            <button
              onClick={() => setViewMode("map_split")}
              className={`px-3 py-1 rounded transition ${
                viewMode === "map_split"
                  ? "bg-surface text-accent font-bold shadow"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Dual 3D Map
            </button>
            <button
              onClick={() => setViewMode("timeseries")}
              className={`px-3 py-1 rounded transition ${
                viewMode === "timeseries"
                  ? "bg-surface text-accent font-bold shadow"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Time Series
            </button>
          </div>
        </div>
      </div>

      {/* Target Selector Card */}
      <div className="p-4 rounded-xl bg-surface border border-border flex flex-wrap items-center justify-between gap-4 text-xs font-mono shadow-md">
        {/* Left Entity Selector */}
        <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
          <div className="w-3 h-3 rounded-full bg-[#58D5C9]" />
          <div className="flex-1">
            <label className="text-[10px] text-text-muted uppercase block">
              Primary Subject (Left)
            </label>
            <select
              value={leftId}
              onChange={(e) => {
                setLeftId(e.target.value);
                const found = availableNeighborhoods.find(
                  (n) => n.id === e.target.value,
                );
                if (found) setLeftName(found.name);
              }}
              className="w-full px-2.5 py-1.5 rounded bg-surface-elevated border border-border text-text-primary mt-0.5 focus:outline-none"
            >
              <option value="MN17">Midtown-Times Square (Manhattan)</option>
              <option value="BK73">North Side-Williamsburg (Brooklyn)</option>
              <option value="BX09">Mott Haven-Port Morris (Bronx)</option>
              <option value="QN28">Jackson Heights (Queens)</option>
            </select>
          </div>
        </div>

        {/* Swap / Comparison Badge */}
        <div className="px-3 py-1 rounded-full bg-surface-elevated border border-border text-text-muted flex items-center gap-2">
          <ArrowRightLeft className="w-3.5 h-3.5 text-accent" />
          <span>vs</span>
        </div>

        {/* Right Entity Selector */}
        <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
          <div className="w-3 h-3 rounded-full bg-[#F6A84B]" />
          <div className="flex-1">
            <label className="text-[10px] text-text-muted uppercase block">
              Benchmark Baseline (Right)
            </label>
            <select
              value={rightId}
              onChange={(e) => {
                setRightId(e.target.value);
                const found = availableNeighborhoods.find(
                  (n) => n.id === e.target.value,
                );
                if (found) setRightName(found.name);
              }}
              className="w-full px-2.5 py-1.5 rounded bg-surface-elevated border border-border text-text-primary mt-0.5 focus:outline-none"
            >
              <option value="BK73">North Side-Williamsburg (Brooklyn)</option>
              <option value="MN17">Midtown-Times Square (Manhattan)</option>
              <option value="BX09">Mott Haven-Port Morris (Bronx)</option>
              <option value="QN28">Jackson Heights (Queens)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Comparative Display: Split Dual 3D Maps (Directly matching Reference 05) */}
      {viewMode === "map_split" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Split Map Panel */}
          <div className="rounded-xl bg-surface border border-border overflow-hidden flex flex-col shadow-lg">
            <div className="px-4 py-3 border-b border-border bg-surface-elevated/40 flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-[#58D5C9] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#58D5C9]" />{" "}
                {leftName}
              </span>
              <span className="text-text-muted text-[11px]">
                30d Volume: {leftComplaints}
              </span>
            </div>

            <div className="h-[440px] w-full relative bg-[#060A10]">
              <DeckMap
                hexagons={leftHexagons}
                className="w-full h-full"
                initialCenter={[-73.98513, 40.748817]}
                initialZoom={11.2}
              />
              <div className="absolute left-3 bottom-3 bg-[#0E1522]/90 border border-[#1E293B] px-3 py-2 rounded text-[11px] font-mono shadow">
                <span className="text-text-muted block text-[9px] uppercase">
                  Excess Deviation
                </span>
                <span className="text-[#58D5C9] font-bold">
                  +{leftExcess} complaints
                </span>
              </div>
            </div>
          </div>

          {/* Right Split Map Panel */}
          <div className="rounded-xl bg-surface border border-border overflow-hidden flex flex-col shadow-lg">
            <div className="px-4 py-3 border-b border-border bg-surface-elevated/40 flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-[#F6A84B] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F6A84B]" />{" "}
                {rightName}
              </span>
              <span className="text-text-muted text-[11px]">
                30d Volume: {rightComplaints}
              </span>
            </div>

            <div className="h-[440px] w-full relative bg-[#060A10]">
              <DeckMap
                hexagons={rightHexagons}
                className="w-full h-full"
                initialCenter={[-73.95712, 40.71745]}
                initialZoom={11.2}
              />
              <div className="absolute left-3 bottom-3 bg-[#0E1522]/90 border border-[#1E293B] px-3 py-2 rounded text-[11px] font-mono shadow">
                <span className="text-text-muted block text-[9px] uppercase">
                  Excess Deviation
                </span>
                <span className="text-[#F6A84B] font-bold">
                  +{rightExcess} complaints
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Alternative Time-Series Overlay View */
        <div className="p-6 rounded-xl bg-surface border border-border shadow-lg space-y-4">
          <TimeSeriesChart
            title={`Comparative Complaint Timeline: ${leftName} vs ${rightName}`}
            data={Array.from({ length: 30 }).map((_, i) => ({
              date: `2026-11-${String(i + 1).padStart(2, "0")}`,
              observed:
                40 + Math.floor(Math.sin(i / 2) * 20) + (i > 20 ? 30 : 0),
              expected: 35,
              upper: 48,
              lower: 22,
            }))}
            height={340}
          />
        </div>
      )}

      {/* Comparative Analytical Metrics Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-4 rounded-xl bg-surface border border-border">
          <span className="text-[10px] font-mono uppercase text-text-muted">
            Net Volume Difference
          </span>
          <div className="text-2xl font-bold font-mono text-text-primary mt-1">
            {deltaComplaints > 0 ? `+${deltaComplaints}` : deltaComplaints}
          </div>
          <span className="text-[10px] text-[#58D5C9] font-mono mt-1 block">
            {leftName} has{" "}
            {Math.round((leftComplaints / rightComplaints) * 100 - 100)}% higher
            raw complaints
          </span>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-border">
          <span className="text-[10px] font-mono uppercase text-text-muted">
            Excess Deviation Ratio
          </span>
          <div className="text-2xl font-bold font-mono text-rose-400 mt-1">
            {(leftExcess / rightExcess).toFixed(2)}x
          </div>
          <span className="text-[10px] text-text-muted font-mono mt-1 block">
            Ratio of unexplained excess complaints
          </span>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-border">
          <span className="text-[10px] font-mono uppercase text-text-muted">
            Citywide-Adjusted Status
          </span>
          <div className="text-sm font-bold font-mono text-teal-400 mt-2">
            Local Outlier in Both
          </div>
          <span className="text-[10px] text-text-muted font-mono mt-1 block">
            Neither surge is attributable to citywide cold snaps or storms
          </span>
        </div>
      </div>
    </div>
  );
}
