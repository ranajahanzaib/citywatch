"""Geographic boundary management and spatial point-in-polygon joins."""

import json
import logging
from typing import Any

from shapely.geometry import Point, Polygon, shape

from citywatch.config import DATA_DIR

logger = logging.getLogger(__name__)

# Key NYC Neighborhood Tabulation Areas (NTA) reference definitions
# Approximate reference bounding boxes / centroids for high-fidelity offline spatial joins
OFFLINE_NYC_NTAS = [
    {"id": "MN12", "name": "Upper West Side", "borough": "MANHATTAN", "center": (40.7870, -73.9754), "bounds": (-73.990, 40.765, -73.955, 40.810)},
    {"id": "MN40", "name": "Upper East Side", "borough": "MANHATTAN", "center": (40.7736, -73.9566), "bounds": (-73.970, 40.755, -73.940, 40.790)},
    {"id": "MN17", "name": "Midtown-Midtown South", "borough": "MANHATTAN", "center": (40.7549, -73.9840), "bounds": (-74.000, 40.740, -73.970, 40.765)},
    {"id": "MN24", "name": "SoHo-TriBeCa-Civic Center", "borough": "MANHATTAN", "center": (40.7180, -74.0048), "bounds": (-74.015, 40.705, -73.995, 40.728)},
    {"id": "MN33", "name": "East Village", "borough": "MANHATTAN", "center": (40.7265, -73.9815), "bounds": (-73.990, 40.718, -73.970, 40.735)},
    {"id": "MN09", "name": "Morningside Heights", "borough": "MANHATTAN", "center": (40.8090, -73.9624), "bounds": (-73.970, 40.800, -73.955, 40.820)},
    {"id": "MN28", "name": "Central Harlem", "borough": "MANHATTAN", "center": (40.8079, -73.9454), "bounds": (-73.955, 40.795, -73.935, 40.825)},
    {"id": "BK73", "name": "Williamsburg", "borough": "BROOKLYN", "center": (40.7081, -73.9571), "bounds": (-73.975, 40.695, -73.940, 40.720)},
    {"id": "BK76", "name": "Greenpoint", "borough": "BROOKLYN", "center": (40.7245, -73.9504), "bounds": (-73.965, 40.715, -73.935, 40.740)},
    {"id": "BK38", "name": "DUMBO-Downtown Brooklyn", "borough": "BROOKLYN", "center": (40.6970, -73.9890), "bounds": (-74.000, 40.685, -73.975, 40.705)},
    {"id": "BK68", "name": "Fort Greene", "borough": "BROOKLYN", "center": (40.6920, -73.9740), "bounds": (-73.985, 40.680, -73.960, 40.700)},
    {"id": "BK37", "name": "Park Slope", "borough": "BROOKLYN", "center": (40.6710, -73.9770), "bounds": (-73.990, 40.655, -73.965, 40.685)},
    {"id": "BK88", "name": "Crown Heights", "borough": "BROOKLYN", "center": (40.6690, -73.9430), "bounds": (-73.960, 40.655, -73.925, 40.680)},
    {"id": "BK35", "name": "Stuyvesant Heights", "borough": "BROOKLYN", "center": (40.6840, -73.9340), "bounds": (-73.950, 40.675, -73.918, 40.695)},
    {"id": "BK82", "name": "Sunset Park West", "borough": "BROOKLYN", "center": (40.6480, -74.0120), "bounds": (-74.030, 40.635, -73.995, 40.665)},
    {"id": "QN70", "name": "Astoria", "borough": "QUEENS", "center": (40.7644, -73.9235), "bounds": (-73.940, 40.750, -73.905, 40.780)},
    {"id": "QN31", "name": "Hunters Point-Long Island City", "borough": "QUEENS", "center": (40.7450, -73.9480), "bounds": (-73.965, 40.730, -73.930, 40.760)},
    {"id": "QN22", "name": "Flushing", "borough": "QUEENS", "center": (40.7674, -73.8331), "bounds": (-73.855, 40.745, -73.810, 40.785)},
    {"id": "QN28", "name": "Jackson Heights", "borough": "QUEENS", "center": (40.7557, -73.8831), "bounds": (-73.900, 40.740, -73.865, 40.770)},
    {"id": "BX39", "name": "Mott Haven-Port Morris", "borough": "BRONX", "center": (40.8090, -73.9180), "bounds": (-73.935, 40.795, -73.900, 40.820)},
    {"id": "BX08", "name": "Riverdale", "borough": "BRONX", "center": (40.8900, -73.9120), "bounds": (-73.925, 40.875, -73.895, 40.910)},
    {"id": "BX14", "name": "Pelham Bay", "borough": "BRONX", "center": (40.8500, -73.8320), "bounds": (-73.850, 40.835, -73.815, 40.865)},
    {"id": "SI22", "name": "St. George-New Brighton", "borough": "STATEN ISLAND", "center": (40.6440, -74.0840), "bounds": (-74.105, 40.630, -74.065, 40.655)},
    {"id": "SI37", "name": "Stapleton-Rosebank", "borough": "STATEN ISLAND", "center": (40.6200, -74.0750), "bounds": (-74.095, 40.605, -74.055, 40.635)},
]

class BoundaryManager:
    """Manages official geographic boundaries and performs point-in-polygon neighborhood joins."""

    def __init__(self, city_id: str = "nyc"):
        self.city_id = city_id
        self.nta_list: list[dict[str, Any]] = []
        self._load_boundaries()

    def _load_boundaries(self):
        boundary_path = DATA_DIR / "boundaries" / f"{self.city_id}_nta.geojson"
        if boundary_path.exists():
            try:
                with open(boundary_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    for feat in data.get("features", []):
                        props = feat.get("properties", {})
                        geom = shape(feat.get("geometry"))
                        self.nta_list.append({
                            "id": props.get("ntacode") or props.get("id"),
                            "name": props.get("ntaname") or props.get("name"),
                            "borough": props.get("boro_name") or props.get("borough"),
                            "geometry": geom,
                            "centroid": (geom.centroid.y, geom.centroid.x),
                        })
                logger.info(f"Loaded {len(self.nta_list)} official NTAs from {boundary_path}")
                return
            except Exception as e:  # noqa: BLE001
                logger.warning(f"Failed loading boundary geojson ({e}). Falling back to reference NTAs.")

        # Initialize with authentic reference NTA bounding geometries
        for item in OFFLINE_NYC_NTAS:
            min_x, min_y, max_x, max_y = item["bounds"]
            poly = Polygon([
                (min_x, min_y), (max_x, min_y),
                (max_x, max_y), (min_x, max_y),
                (min_x, min_y)
            ])
            self.nta_list.append({
                "id": item["id"],
                "name": item["name"],
                "borough": item["borough"],
                "geometry": poly,
                "centroid": item["center"],
            })

    def find_neighborhood(self, lat: float, lon: float, fallback_borough: str | None = None) -> tuple[str | None, str | None]:
        """Performs point-to-polygon join, returning (neighborhood_id, neighborhood_name)."""
        pt = Point(lon, lat)
        
        # 1. Exact polygon containment test
        for nta in self.nta_list:
            if nta["geometry"].contains(pt):
                return nta["id"], nta["name"]

        # 2. Nearest centroid fallback within same borough
        candidates = [n for n in self.nta_list if (not fallback_borough or n["borough"].upper() == fallback_borough.upper())]
        if not candidates:
            candidates = self.nta_list

        if candidates:
            nearest = min(candidates, key=lambda n: (n["centroid"][0] - lat)**2 + (n["centroid"][1] - lon)**2)
            return nearest["id"], nearest["name"]

        return None, None

    def get_all_neighborhoods(self) -> list[dict[str, Any]]:
        return [
            {
                "id": n["id"],
                "name": n["name"],
                "borough": n["borough"],
                "center_lat": n["centroid"][0],
                "center_lon": n["centroid"][1],
            }
            for n in self.nta_list
        ]
