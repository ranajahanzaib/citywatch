"use client";

import { Clock, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { useExplorerStore } from "../stores/useExplorerStore";

export function TimeExplorer() {
  const { currentDate, setCurrentDate, isPlaying, setIsPlaying } =
    useExplorerStore();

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

  const currentIndex = Math.max(0, dates.indexOf(currentDate));

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentDate(dates[currentIndex - 1]);
  };

  const handleNext = () => {
    if (currentIndex < dates.length - 1)
      setCurrentDate(dates[currentIndex + 1]);
  };

  return (
    <div className="h-14 border-t border-border bg-surface px-4 flex items-center justify-between text-xs z-30 select-none">
      {/* Playback Controls */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-1.5 rounded-md bg-accent/15 border border-accent/40 text-accent hover:bg-accent/25 transition"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="p-1.5 rounded hover:bg-surface-elevated text-text-secondary disabled:opacity-30 transition"
        >
          <SkipBack className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handleNext}
          disabled={currentIndex === dates.length - 1}
          className="p-1.5 rounded hover:bg-surface-elevated text-text-secondary disabled:opacity-30 transition"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center space-x-1.5 pl-3 border-l border-border text-text-muted">
          <Clock className="w-3.5 h-3.5" />
          <span className="font-mono text-text-primary font-semibold">
            {currentDate}
          </span>
        </div>
      </div>

      {/* Scrub timeline */}
      <div className="flex-1 max-w-xl mx-8 flex items-center space-x-2">
        <span className="text-[10px] text-text-muted font-mono">
          {dates[0]}
        </span>
        <div className="flex-1 relative flex items-center">
          <input
            type="range"
            min="0"
            max={dates.length - 1}
            value={currentIndex}
            onChange={(e) => setCurrentDate(dates[Number(e.target.value)])}
            className="w-full accent-accent h-1 bg-surface-elevated rounded cursor-pointer"
          />
        </div>
        <span className="text-[10px] text-text-muted font-mono">
          {dates[dates.length - 1]}
        </span>
      </div>

      {/* Status info */}
      <div className="flex items-center space-x-4 text-[10px] text-text-muted font-mono">
        <span>Coverage: 2020–present</span>
        <span className="text-accent">Model: v1.0.0</span>
      </div>
    </div>
  );
}
