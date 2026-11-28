"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { DeckMap } from "../../maps/DeckMap";
import { fetchCityOverview, fetchHexagons } from "../../services/api";
import { TimeSeriesChart } from "../../visualizations/TimeSeriesChart";

export default function TimelinePage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [overview, setOverview] = useState<any>(null);
  const [hexagons, setHexagons] = useState<any[]>([]);

  const dates = [
    "2026-11-20",
    "2026-11-21",
    "2026-11-22",
    "2026-11-23",
    "2026-11-24",
    "2026-11-25",
    "2026-11-26",
    "2026-11-27",
    "2026-11-28",
  ];

  useEffect(() => {
    fetchCityOverview("nyc").then(setOverview);
    fetchHexagons(undefined, undefined, 8).then(setHexagons);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % dates.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [isPlaying, dates.length]);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accent">
            Temporal Intelligence
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            Historical Signal Replay
          </h1>
        </div>
        <div className="flex items-center space-x-3 bg-surface p-2 rounded-lg border border-border text-xs font-mono">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 rounded bg-accent text-[#090E14] hover:bg-accent-hover transition"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
          <button
            onClick={() => setStep(0)}
            className="p-1.5 rounded hover:bg-surface-elevated text-text-muted transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="text-text-primary font-bold pl-2">
            {dates[step]}
          </span>
        </div>
      </div>

      <p className="text-xs text-text-secondary max-w-3xl leading-relaxed">
        Observe the temporal evolution of municipal service requests and anomaly
        waves over time. Step through historical dates to track how localized
        spikes develop into persistent multi-day events.
      </p>

      {/* Map Replay View */}
      <div className="p-5 rounded-lg bg-surface border border-border space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-text-primary font-mono uppercase">
            Spatial Anomaly Wave: {dates[step]}
          </h3>
          <span className="text-xs font-mono text-accent">
            Step {step + 1} of {dates.length}
          </span>
        </div>
        <div className="h-[380px] rounded overflow-hidden border border-border relative">
          <DeckMap
            hexagons={hexagons}
            className="w-full h-full"
            initialZoom={11.0}
          />
        </div>
      </div>

      {/* Aggregate Citywide Timeline */}
      {overview && (
        <div className="p-5 rounded-lg bg-surface border border-border space-y-3">
          <h3 className="text-sm font-bold text-text-primary font-mono uppercase">
            30-Day Citywide Activity Stream
          </h3>
          <TimeSeriesChart data={overview.recent_trend} height={240} />
        </div>
      )}
    </div>
  );
}
