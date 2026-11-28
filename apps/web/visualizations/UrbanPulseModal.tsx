"use client";

import { H3HexagonData } from "@citywatch/shared-types";
import { Compass, Pause, Play, RotateCcw, X, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DeckMap } from "../maps/DeckMap";
import { useExplorerStore } from "../stores/useExplorerStore";

interface UrbanPulseModalProps {
  hexagons: H3HexagonData[];
  onClose: () => void;
}

export function UrbanPulseModal({ hexagons, onClose }: UrbanPulseModalProps) {
  const { is3D, setIs3D, extrusionHeight, setExtrusionHeight } =
    useExplorerStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [applyCitywideAdjustment, setApplyCitywideAdjustment] = useState(true);

  // Auto-enable 3D mode on mount for the signature extruded perspective (01.jpeg)
  useEffect(() => {
    setIs3D(true);
    setExtrusionHeight(80);
  }, [setIs3D, setExtrusionHeight]);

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
    if (!isPlaying) return;
    const intervalMs = Math.max(400, Math.round(1400 / playbackSpeed));
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % dates.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, dates.length]);

  // Modulate 3D anomaly column emergence dynamically across the timeline
  const pulseHexagons = useMemo(() => {
    return hexagons.map((h, i) => {
      // Periodic wave function modulating cell intensity over time
      const phase = (currentStep * 0.7 + (i % 7) * 0.9) % (2 * Math.PI);
      const intensity = Math.max(0.2, (Math.sin(phase) + 1) / 2);

      const citywideFactor = applyCitywideAdjustment
        ? 1.0 + 0.3 * Math.sin(currentStep * 0.5)
        : 1.0;
      const rawExcess = Math.round(h.observed_count * intensity);
      const adjustedExcess = applyCitywideAdjustment
        ? Math.max(
            0,
            Math.round(rawExcess - h.expected_count * (citywideFactor - 1.0)),
          )
        : rawExcess;

      return {
        ...h,
        observed_count: Math.round(h.observed_count * intensity * 1.5),
        excess_count: adjustedExcess,
        severity_score: Math.min(
          100,
          Math.round(h.severity_score * (0.5 + 0.8 * intensity)),
        ),
      };
    });
  }, [hexagons, currentStep, applyCitywideAdjustment]);

  const totalComplaints = useMemo(
    () => pulseHexagons.reduce((sum, h) => sum + h.observed_count, 0),
    [pulseHexagons],
  );
  const activeSpikes = useMemo(
    () =>
      pulseHexagons.filter((h) => h.excess_count >= 5 || h.severity_score >= 60)
        .length,
    [pulseHexagons],
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#060A10] text-[#E6EDF5] flex flex-col overflow-hidden animate-in fade-in duration-300">
      {/* Top Floating Glass Telemetry HUD */}
      <div className="absolute top-5 left-5 right-5 z-20 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-3 pointer-events-auto bg-[#0E1522]/90 border border-[#1E293B] backdrop-blur-md px-4 py-2.5 rounded-lg shadow-2xl">
          <div className="w-2.5 h-2.5 rounded-full bg-[#58D5C9] animate-ping" />
          <div className="flex flex-col">
            <span className="font-bold text-xs uppercase tracking-widest text-[#E6EDF5] flex items-center gap-1.5">
              <span>01 — Urban Pulse</span>
              <span className="text-[#657487] font-normal">
                | 3D Geospatial Observatory
              </span>
            </span>
            <span className="text-[10px] text-[#91A0B3] font-mono">
              Observation Date:{" "}
              <span className="text-[#58D5C9] font-bold">
                {dates[currentStep]}
              </span>
            </span>
          </div>
        </div>

        {/* Telemetry KPI Badges */}
        <div className="flex items-center space-x-3 pointer-events-auto">
          <div className="bg-[#0E1522]/90 border border-[#1E293B] backdrop-blur-md px-4 py-2 rounded-lg text-xs font-mono shadow-2xl flex items-center space-x-4">
            <div>
              <span className="text-[#657487] block text-[9px] uppercase tracking-wider">
                Active Deviations
              </span>
              <span className="text-[#F05C62] font-bold text-sm">
                +{activeSpikes} cells
              </span>
            </div>
            <div className="border-l border-[#1E293B] pl-4">
              <span className="text-[#657487] block text-[9px] uppercase tracking-wider">
                Complaints
              </span>
              <span className="text-[#E6EDF5] font-bold text-sm">
                {totalComplaints.toLocaleString()}
              </span>
            </div>
            <div className="border-l border-[#1E293B] pl-4">
              <span className="text-[#657487] block text-[9px] uppercase tracking-wider">
                Citywide Adjusted
              </span>
              <button
                onClick={() =>
                  setApplyCitywideAdjustment(!applyCitywideAdjustment)
                }
                className={`text-[10px] px-2 py-0.5 rounded font-semibold transition ${
                  applyCitywideAdjustment
                    ? "bg-[#58D5C9]/20 text-[#58D5C9] border border-[#58D5C9]/40"
                    : "bg-[#1E293B] text-[#91A0B3]"
                }`}
              >
                {applyCitywideAdjustment ? "ON (Active)" : "OFF (Raw)"}
              </button>
            </div>
          </div>

          <button
            onClick={() => setIs3D(!is3D)}
            className="pointer-events-auto bg-[#0E1522]/90 border border-[#1E293B] hover:border-[#58D5C9]/50 text-[#E6EDF5] px-3 py-2 rounded-lg text-xs font-mono transition flex items-center gap-1.5 shadow-2xl"
          >
            <Compass className="w-3.5 h-3.5 text-[#58D5C9]" />
            {is3D ? "3D View (50°)" : "2D Planar"}
          </button>

          <button
            onClick={onClose}
            className="pointer-events-auto bg-[#0E1522]/90 border border-[#1E293B] hover:bg-[#1E293B] text-[#E6EDF5] p-2 rounded-lg transition shadow-2xl"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Full-Screen 3D DeckMap */}
      <div className="w-full h-full relative">
        <DeckMap
          hexagons={pulseHexagons}
          className="w-full h-full"
          initialCenter={[-73.98513, 40.748817]}
          initialZoom={11.4}
        />

        {/* 3D Vertical Scale Legend Overlay (Matching Reference 01 & 05) */}
        <div className="absolute left-6 bottom-28 z-20 bg-[#0E1522]/90 border border-[#1E293B] backdrop-blur-md p-3 rounded-lg text-xs font-mono shadow-2xl pointer-events-auto space-y-2">
          <div className="text-[10px] font-bold text-[#657487] uppercase tracking-wider flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#58D5C9]" /> 3D Pulse Scale
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#F05C62] inline-block shadow-[0_0_8px_#F05C62]" />
              <span className="text-[#E6EDF5]">Critical Spikes (&gt;85)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#F6A84B] inline-block shadow-[0_0_8px_#F6A84B]" />
              <span className="text-[#E6EDF5]">High Deviation (70–84)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#E5A93C] inline-block" />
              <span className="text-[#E6EDF5]">Moderate (50–69)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#58D5C9] inline-block shadow-[0_0_8px_#58D5C9]" />
              <span className="text-[#E6EDF5]">Elevated Activity (25–49)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#263241] inline-block" />
              <span className="text-[#657487]">Baseline Normal (0–24)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Cinematic Playback Scrubber Bar */}
      <div className="absolute bottom-6 left-6 right-6 z-20 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto w-full max-w-4xl mx-auto bg-[#0E1522]/95 border border-[#1E293B] backdrop-blur-lg px-6 py-3.5 rounded-xl shadow-2xl flex items-center space-x-6">
          {/* Play/Pause Button */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-full bg-[#58D5C9] text-[#090E14] flex items-center justify-center hover:bg-[#72ded5] transition shadow-[0_0_15px_rgba(88,213,201,0.4)]"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          {/* Reset Button */}
          <button
            onClick={() => setCurrentStep(0)}
            className="text-[#657487] hover:text-[#E6EDF5] p-1.5 transition"
            aria-label="Restart"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Timeline Step Track */}
          <div className="flex-1 flex flex-col space-y-1.5">
            <div className="flex justify-between text-[10px] font-mono text-[#657487]">
              <span>{dates[0]}</span>
              <span className="text-[#58D5C9] font-bold">
                {dates[currentStep]}
              </span>
              <span>{dates[dates.length - 1]}</span>
            </div>
            <div className="relative w-full h-2 bg-[#1E293B] rounded-full overflow-hidden">
              <div
                className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-[#58D5C9] to-[#F05C62] transition-all duration-300"
                style={{
                  width: `${((currentStep + 1) / dates.length) * 100}%`,
                }}
              />
            </div>
            {/* Step markers */}
            <div className="flex justify-between px-1">
              {dates.map((d, idx) => (
                <button
                  key={d}
                  onClick={() => setCurrentStep(idx)}
                  className={`w-2 h-2 rounded-full transition ${
                    idx === currentStep
                      ? "bg-[#58D5C9] ring-2 ring-[#58D5C9]/40 scale-125"
                      : "bg-[#263241] hover:bg-[#657487]"
                  }`}
                  title={d}
                />
              ))}
            </div>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center space-x-1 border-l border-[#1E293B] pl-4 font-mono text-xs">
            {[1, 2, 4].map((spd) => (
              <button
                key={spd}
                onClick={() => setPlaybackSpeed(spd)}
                className={`px-2 py-1 rounded transition text-[11px] ${
                  playbackSpeed === spd
                    ? "bg-[#58D5C9]/20 text-[#58D5C9] font-bold border border-[#58D5C9]/40"
                    : "text-[#657487] hover:text-[#E6EDF5]"
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
