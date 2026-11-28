"use client";

import { H3HexagonData } from "@citywatch/shared-types";
import { useEffect, useState } from "react";
import { AreaInspector } from "../../components/AreaInspector";
import { LayerControls } from "../../components/LayerControls";
import { TimeExplorer } from "../../components/TimeExplorer";
import { DeckMap } from "../../maps/DeckMap";
import { fetchHexagons } from "../../services/api";
import { useExplorerStore } from "../../stores/useExplorerStore";
import { UrbanPulseModal } from "../../visualizations/UrbanPulseModal";

export default function ExplorePage() {
  const {
    currentDate,
    selectedCategory,
    h3Resolution,
    isUrbanPulseOpen,
    setIsUrbanPulseOpen,
  } = useExplorerStore();

  const [hexagons, setHexagons] = useState<H3HexagonData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchHexagons(currentDate, selectedCategory, h3Resolution)
      .then((data) => {
        if (isMounted) {
          setHexagons(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching hexagons:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentDate, selectedCategory, h3Resolution]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative">
      {/* Workspace Body: LayerControls + Interactive Map + AreaInspector */}
      <div className="flex-1 flex overflow-hidden">
        <LayerControls />

        <div className="flex-1 relative bg-[#090E14] overflow-hidden">
          {loading && (
            <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded bg-surface/90 border border-border text-xs font-mono text-text-muted flex items-center space-x-2 backdrop-blur">
              <div className="w-2 h-2 rounded-full bg-accent animate-ping" />
              <span>Querying analytical view...</span>
            </div>
          )}

          <DeckMap hexagons={hexagons} className="w-full h-full" />
        </div>

        <AreaInspector />
      </div>

      {/* Bottom Temporal Control */}
      <TimeExplorer />

      {/* Signature Urban Pulse Cinematic Modal */}
      {isUrbanPulseOpen && (
        <UrbanPulseModal
          hexagons={hexagons}
          onClose={() => setIsUrbanPulseOpen(false)}
        />
      )}
    </div>
  );
}
