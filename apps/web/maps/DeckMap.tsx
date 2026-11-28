"use client";

import { H3HexagonData } from "@citywatch/shared-types";
import { Deck } from "@deck.gl/core";
import { H3HexagonLayer } from "@deck.gl/geo-layers";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { useExplorerStore } from "../stores/useExplorerStore";

interface DeckMapProps {
  hexagons: H3HexagonData[];
  onSelectHexagon?: (hex: H3HexagonData | null) => void;
  className?: string;
  initialCenter?: [number, number];
  initialZoom?: number;
}

// Perceptually calibrated RGB color mappings
function getHexColor(
  hex: H3HexagonData,
  layerType: string,
): [number, number, number, number] {
  if (layerType === "severity") {
    const s = hex.severity_score;
    if (s >= 85) return [240, 92, 98, 220]; // Exceptional: Coral Red
    if (s >= 70) return [246, 168, 75, 200]; // High: Orange
    if (s >= 50) return [229, 169, 60, 180]; // Moderate: Amber
    if (s >= 25) return [88, 213, 201, 150]; // Elevated: Teal
    return [38, 50, 65, 120]; // Normal: Slate
  }

  if (layerType === "deviation") {
    const dev = hex.relative_deviation;
    if (dev > 1.5) return [240, 92, 98, 230];
    if (dev > 0.5) return [246, 168, 75, 200];
    if (dev > 0.2) return [229, 169, 60, 160];
    if (dev < -0.3) return [71, 143, 232, 180];
    return [38, 50, 65, 100];
  }

  if (layerType === "excess") {
    const ex = hex.excess_count;
    if (ex >= 15) return [240, 92, 98, 220];
    if (ex >= 8) return [246, 168, 75, 200];
    if (ex >= 3) return [229, 169, 60, 160];
    return [38, 50, 65, 100];
  }

  // Default: Volume (Sequential Dark Blue -> Cyan -> Amber)
  const vol = hex.observed_count;
  if (vol >= 30) return [246, 168, 75, 230];
  if (vol >= 15) return [88, 213, 201, 200];
  if (vol >= 5) return [71, 143, 232, 160];
  return [21, 31, 43, 140];
}

export function DeckMap({
  hexagons,
  onSelectHexagon,
  className = "w-full h-full min-h-[500px]",
  initialCenter = [-73.98513, 40.748817],
  initialZoom = 11.2,
}: DeckMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const deckCanvasRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const deckRef = useRef<Deck | null>(null);

  const {
    is3D,
    extrusionHeight,
    activeLayer,
    selectedHexagon,
    setSelectedHexagon,
  } = useExplorerStore();
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    hex: H3HexagonData;
  } | null>(null);

  // Initialize MapLibre GL
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Dark cartographic baseline style powered by OpenStreetMap tiles (free, public, no API key required)
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          "osm-tiles": {
            type: "raster",
            tiles: [
              "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            ],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "osm-layer",
            type: "raster",
            source: "osm-tiles",
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: initialCenter,
      zoom: initialZoom,
      pitch: is3D ? 45 : 0,
      bearing: 0,
      attributionControl: { compact: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "top-right",
    );
    mapRef.current = map;

    // Initialize Deck.gl
    const deck = new Deck({
      canvas: deckCanvasRef.current!,
      width: "100%",
      height: "100%",
      initialViewState: {
        longitude: initialCenter[0],
        latitude: initialCenter[1],
        zoom: initialZoom,
        pitch: is3D ? 45 : 0,
        bearing: 0,
      },
      controller: false, // MapLibre controls navigation
      onViewStateChange: ({ viewState }) => {
        deck.setProps({ viewState });
      },
    });
    deckRef.current = deck;

    // Synchronize MapLibre camera events to deck.gl
    const updateDeckViewState = () => {
      if (!deckRef.current || !mapRef.current) return;
      const center = map.getCenter();
      deckRef.current.setProps({
        viewState: {
          longitude: center.lng,
          latitude: center.lat,
          zoom: map.getZoom(),
          pitch: map.getPitch(),
          bearing: map.getBearing(),
        },
      });
    };

    map.on("move", updateDeckViewState);
    map.on("resize", updateDeckViewState);

    return () => {
      map.remove();
      deck.finalize();
    };
  }, []);

  // Update pitch when 2D/3D toggle changes
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.easeTo({
        pitch: is3D ? 50 : 0,
        duration: 800,
      });
    }
  }, [is3D]);

  // Update deck.gl H3 layers
  useEffect(() => {
    if (!deckRef.current) return;

    const layer = new H3HexagonLayer<H3HexagonData>({
      id: "citywatch-h3-layer",
      data: hexagons,
      pickable: true,
      wireframe: false,
      filled: true,
      extruded: is3D,
      getHexagon: (d) => d.h3_index,
      getFillColor: (d) => getHexColor(d, activeLayer),
      getElevation: (d) =>
        is3D ? Math.max(d.observed_count, 1) * extrusionHeight : 0,
      elevationScale: 1,
      opacity: 0.85,
      material: {
        ambient: 0.6,
        diffuse: 0.8,
        shininess: 32,
      },
      updateTriggers: {
        getFillColor: [activeLayer],
        getElevation: [is3D, extrusionHeight],
      },
      onHover: (info) => {
        if (info.object) {
          setHoverInfo({
            x: info.x,
            y: info.y,
            hex: info.object as H3HexagonData,
          });
        } else {
          setHoverInfo(null);
        }
      },
      onClick: (info) => {
        if (info.object) {
          const hex = info.object as H3HexagonData;
          setSelectedHexagon(hex);
          if (onSelectHexagon) onSelectHexagon(hex);
        }
      },
    });

    deckRef.current.setProps({ layers: [layer] });
  }, [hexagons, activeLayer, is3D, extrusionHeight]);

  return (
    <div className={`relative ${className}`}>
      {/* MapLibre container with dark map filter */}
      <div
        ref={mapContainerRef}
        className="absolute inset-0 w-full h-full [&_.maplibregl-canvas]:invert [&_.maplibregl-canvas]:hue-rotate-180 [&_.maplibregl-canvas]:brightness-[0.82] [&_.maplibregl-canvas]:contrast-[0.95]"
      />

      {/* deck.gl canvas overlay */}
      <canvas
        ref={deckCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ pointerEvents: "auto" }}
      />

      {/* Hover Tooltip */}
      {hoverInfo && (
        <div
          className="absolute z-30 pointer-events-none bg-surface/95 border border-border p-3 rounded-md shadow-xl text-xs backdrop-blur-md transition-all duration-75"
          style={{ left: hoverInfo.x + 12, top: hoverInfo.y + 12 }}
        >
          <div className="font-mono text-accent font-semibold mb-1">
            Cell {hoverInfo.hex.h3_index.slice(0, 11)}...
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-text-secondary">
            <span>Observed:</span>
            <span className="font-mono text-text-primary text-right">
              {hoverInfo.hex.observed_count}
            </span>
            <span>Expected:</span>
            <span className="font-mono text-text-primary text-right">
              {hoverInfo.hex.expected_count.toFixed(1)}
            </span>
            <span>Excess:</span>
            <span className="font-mono text-deviation-positive font-semibold text-right">
              +{hoverInfo.hex.excess_count.toFixed(1)}
            </span>
            <span>Robust Z:</span>
            <span className="font-mono text-text-primary text-right">
              {hoverInfo.hex.robust_z.toFixed(2)}
            </span>
            <span>Severity:</span>
            <span className="font-mono text-right font-semibold uppercase text-accent">
              {hoverInfo.hex.severity_score} ({hoverInfo.hex.severity_band})
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
