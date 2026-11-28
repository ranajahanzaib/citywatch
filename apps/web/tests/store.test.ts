import { H3HexagonData } from "@citywatch/shared-types";
import { beforeEach, describe, expect, it } from "vitest";
import { useExplorerStore } from "../stores/useExplorerStore";

describe("useExplorerStore", () => {
  beforeEach(() => {
    // Reset to defaults
    useExplorerStore.setState({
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
    });
  });

  it("initializes with expected default values", () => {
    const state = useExplorerStore.getState();
    expect(state.currentDate).toBe("2026-11-28");
    expect(state.selectedCategory).toBe("all");
    expect(state.h3Resolution).toBe(8);
    expect(state.activeLayer).toBe("severity");
    expect(state.is3D).toBe(false);
    expect(state.selectedHexagon).toBeNull();
    expect(state.pinnedHexagons).toHaveLength(0);
  });

  it("updates current date and filters", () => {
    useExplorerStore.getState().setCurrentDate("2026-11-20");
    expect(useExplorerStore.getState().currentDate).toBe("2026-11-20");

    useExplorerStore.getState().setSelectedCategory("noise_residential");
    expect(useExplorerStore.getState().selectedCategory).toBe(
      "noise_residential",
    );

    useExplorerStore.getState().setSelectedBorough("Brooklyn");
    expect(useExplorerStore.getState().selectedBorough).toBe("Brooklyn");
  });

  it("toggles 3D extrusion and changes active layer", () => {
    useExplorerStore.getState().setIs3D(true);
    expect(useExplorerStore.getState().is3D).toBe(true);

    useExplorerStore.getState().setExtrusionHeight(120);
    expect(useExplorerStore.getState().extrusionHeight).toBe(120);

    useExplorerStore.getState().setActiveLayer("excess");
    expect(useExplorerStore.getState().activeLayer).toBe("excess");
  });

  it("manages selected and pinned hexagons correctly", () => {
    const mockHex: H3HexagonData = {
      h3_index: "882a100d29fffff",
      observed_count: 35,
      expected_count: 8,
      excess_count: 27,
      relative_deviation: 3.375,
      robust_z_score: 4.5,
      severity_score: 82.5,
      severity_band: "exceptional",
      is_anomaly: true,
      neighborhood_name: "Midtown",
      borough: "Manhattan",
    };

    useExplorerStore.getState().setSelectedHexagon(mockHex);
    expect(useExplorerStore.getState().selectedHexagon?.h3_index).toBe(
      "882a100d29fffff",
    );

    // Pin hexagon
    useExplorerStore.getState().togglePinHexagon(mockHex);
    expect(useExplorerStore.getState().pinnedHexagons).toHaveLength(1);
    expect(useExplorerStore.getState().pinnedHexagons[0].h3_index).toBe(
      "882a100d29fffff",
    );

    // Toggle pin off
    useExplorerStore.getState().togglePinHexagon(mockHex);
    expect(useExplorerStore.getState().pinnedHexagons).toHaveLength(0);
  });

  it("controls playback and Urban Pulse modal", () => {
    useExplorerStore.getState().setIsUrbanPulseOpen(true);
    expect(useExplorerStore.getState().isUrbanPulseOpen).toBe(true);

    useExplorerStore.getState().setIsPlaying(true);
    expect(useExplorerStore.getState().isPlaying).toBe(true);

    useExplorerStore.getState().setPlaybackSpeed(2);
    expect(useExplorerStore.getState().playbackSpeed).toBe(2);
  });
});
