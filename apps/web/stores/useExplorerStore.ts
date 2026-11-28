import { H3HexagonData, H3Resolution } from "@citywatch/shared-types";
import { create } from "zustand";

export type LayerType =
  | "volume"
  | "expected"
  | "excess"
  | "deviation"
  | "severity"
  | "clusters"
  | "events";

interface ExplorerState {
  currentDate: string;
  selectedCategory: string;
  selectedBorough: string;
  h3Resolution: H3Resolution;
  activeLayer: LayerType;
  is3D: boolean;
  extrusionHeight: number;
  selectedHexagon: H3HexagonData | null;
  pinnedHexagons: H3HexagonData[];
  isUrbanPulseOpen: boolean;
  isPlaying: boolean;
  playbackSpeed: number;

  setCurrentDate: (date: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedBorough: (borough: string) => void;
  setH3Resolution: (resolution: H3Resolution) => void;
  setActiveLayer: (layer: LayerType) => void;
  setIs3D: (is3D: boolean) => void;
  setExtrusionHeight: (height: number) => void;
  setSelectedHexagon: (hex: H3HexagonData | null) => void;
  togglePinHexagon: (hex: H3HexagonData) => void;
  setIsUrbanPulseOpen: (open: boolean) => void;
  setIsPlaying: (playing: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
}

export const useExplorerStore = create<ExplorerState>((set) => ({
  currentDate: "2026-11-28",
  selectedCategory: "all",
  selectedBorough: "all",
  h3Resolution: 8,
  activeLayer: "severity",
  is3D: false,
  extrusionHeight: 50,
  selectedHexagon: null,
  pinnedHexagons: [],
  isUrbanPulseOpen: false,
  isPlaying: false,
  playbackSpeed: 1,

  setCurrentDate: (date) => set({ currentDate: date }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedBorough: (borough) => set({ selectedBorough: borough }),
  setH3Resolution: (resolution) => set({ h3Resolution: resolution }),
  setActiveLayer: (layer) => set({ activeLayer: layer }),
  setIs3D: (is3D) => set({ is3D }),
  setExtrusionHeight: (height) => set({ extrusionHeight: height }),
  setSelectedHexagon: (hex) => set({ selectedHexagon: hex }),
  togglePinHexagon: (hex) =>
    set((state) => {
      const exists = state.pinnedHexagons.some(
        (h) => h.h3_index === hex.h3_index,
      );
      if (exists) {
        return {
          pinnedHexagons: state.pinnedHexagons.filter(
            (h) => h.h3_index !== hex.h3_index,
          ),
        };
      }
      return { pinnedHexagons: [...state.pinnedHexagons, hex].slice(0, 4) };
    }),
  setIsUrbanPulseOpen: (open) => set({ isUrbanPulseOpen: open }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
}));
