"use client";

import { H3Resolution } from "@citywatch/shared-types";
import { Layers } from "lucide-react";
import { LayerType, useExplorerStore } from "../stores/useExplorerStore";

export function LayerControls() {
  const {
    activeLayer,
    setActiveLayer,
    is3D,
    setIs3D,
    extrusionHeight,
    setExtrusionHeight,
    h3Resolution,
    setH3Resolution,
    selectedCategory,
    setSelectedCategory,
    selectedBorough,
    setSelectedBorough,
  } = useExplorerStore();

  const layers: { id: LayerType; label: string }[] = [
    { id: "severity", label: "Anomaly Severity" },
    { id: "excess", label: "Excess Complaints" },
    { id: "deviation", label: "Relative Deviation" },
    { id: "volume", label: "Complaint Volume" },
  ];

  const categories = [
    { id: "all", label: "All Categories" },
    { id: "noise", label: "Noise" },
    { id: "housing", label: "Housing / Heat" },
    { id: "sanitation", label: "Sanitation" },
    { id: "water", label: "Water System" },
    { id: "streets", label: "Street Conditions" },
    { id: "infrastructure", label: "Infrastructure" },
    { id: "sewer", label: "Sewer / Flood" },
    { id: "transportation", label: "Transportation" },
    { id: "parks", label: "Parks & Trees" },
  ];

  const boroughs = [
    { id: "all", label: "All Boroughs" },
    { id: "MANHATTAN", label: "Manhattan" },
    { id: "BROOKLYN", label: "Brooklyn" },
    { id: "QUEENS", label: "Queens" },
    { id: "BRONX", label: "Bronx" },
    { id: "STATEN ISLAND", label: "Staten Island" },
  ];

  const resolutions: { res: H3Resolution; label: string; scale: string }[] = [
    { res: 7, label: "Res 7", scale: "~5.1 km²" },
    { res: 8, label: "Res 8", scale: "~0.73 km²" },
    { res: 9, label: "Res 9", scale: "~0.10 km²" },
  ];

  return (
    <div className="w-72 border-r border-border bg-surface flex flex-col h-full overflow-y-auto p-4 space-y-6 text-xs">
      {/* Layer selector */}
      <div>
        <label className="text-[10px] uppercase font-mono tracking-wider text-text-muted mb-2 flex items-center space-x-1.5">
          <Layers className="w-3.5 h-3.5" />
          <span>Analytical Map Layer</span>
        </label>
        <div className="space-y-1">
          {layers.map((l) => (
            <button
              key={l.id}
              onClick={() => setActiveLayer(l.id)}
              className={`w-full text-left px-3 py-2 rounded text-xs transition flex items-center justify-between ${
                activeLayer === l.id
                  ? "bg-accent/15 border border-accent/40 text-accent font-semibold"
                  : "bg-surface-elevated/40 border border-transparent text-text-secondary hover:text-text-primary hover:bg-surface-elevated"
              }`}
            >
              <span>{l.label}</span>
              {activeLayer === l.id && (
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div>
        <label className="text-[10px] uppercase font-mono tracking-wider text-text-muted mb-2 block">
          Complaint Category
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded bg-surface-elevated border border-border text-text-primary text-xs focus:outline-none focus:border-accent"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Borough Filter */}
      <div>
        <label className="text-[10px] uppercase font-mono tracking-wider text-text-muted mb-2 block">
          Borough Geography
        </label>
        <select
          value={selectedBorough}
          onChange={(e) => setSelectedBorough(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded bg-surface-elevated border border-border text-text-primary text-xs focus:outline-none focus:border-accent"
        >
          {boroughs.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      {/* H3 Spatial Scale */}
      <div>
        <label className="text-[10px] uppercase font-mono tracking-wider text-text-muted mb-2 flex items-center justify-between">
          <span>H3 Spatial Index Scale</span>
          <span className="font-mono text-accent">
            Resolution {h3Resolution}
          </span>
        </label>
        <div className="grid grid-cols-3 gap-1">
          {resolutions.map((r) => (
            <button
              key={r.res}
              onClick={() => setH3Resolution(r.res)}
              className={`p-1.5 rounded text-center border transition ${
                h3Resolution === r.res
                  ? "bg-accent/15 border-accent text-accent font-semibold"
                  : "bg-surface-elevated border-border text-text-muted hover:text-text-primary"
              }`}
            >
              <div className="font-mono text-[11px]">{r.label}</div>
              <div className="text-[9px] text-text-muted">{r.scale}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 2D / 3D Visualization Controls */}
      <div className="pt-2 border-t border-border space-y-3">
        <label className="text-[10px] uppercase font-mono tracking-wider text-text-muted block">
          Projection & Extrusion
        </label>
        <div className="flex items-center justify-between">
          <span className="text-text-secondary">3D Hexagon Extrusion</span>
          <button
            onClick={() => setIs3D(!is3D)}
            className={`w-9 h-5 rounded-full p-0.5 transition ${
              is3D ? "bg-accent" : "bg-surface-elevated border border-border"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                is3D ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {is3D && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-text-muted font-mono">
              <span>Height Scale</span>
              <span>{extrusionHeight}x</span>
            </div>
            <input
              type="range"
              min="10"
              max="150"
              value={extrusionHeight}
              onChange={(e) => setExtrusionHeight(Number(e.target.value))}
              className="w-full accent-accent h-1.5 bg-surface-elevated rounded-lg cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );
}
