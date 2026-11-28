"""H3 spatial indexing and geometry operations for CityWatch."""

import logging
from typing import Any

import h3

logger = logging.getLogger(__name__)

SUPPORTED_RESOLUTIONS = [6, 7, 8, 9]

class H3Indexer:
    """Manages multi-resolution H3 indexing, geometries, and topological queries."""

    @staticmethod
    def latlng_to_h3(lat: float, lon: float, resolution: int = 8) -> str:
        """Converts (lat, lon) to H3 index string at the given resolution."""
        return h3.latlng_to_cell(lat, lon, resolution)

    @staticmethod
    def compute_all_resolutions(lat: float, lon: float) -> dict[str, str]:
        """Calculates H3 cell index for all supported analytical resolutions (6, 7, 8, 9)."""
        return {
            "h3_res6": h3.latlng_to_cell(lat, lon, 6),
            "h3_res7": h3.latlng_to_cell(lat, lon, 7),
            "h3_res8": h3.latlng_to_cell(lat, lon, 8),
            "h3_res9": h3.latlng_to_cell(lat, lon, 9),
        }

    @staticmethod
    def get_centroid(h3_index: str) -> tuple[float, float]:
        """Returns (lat, lon) centroid for an H3 cell."""
        lat, lon = h3.cell_to_latlng(h3_index)
        return lat, lon

    @staticmethod
    def get_cell_polygon(h3_index: str) -> list[tuple[float, float]]:
        """Returns GeoJSON-style [[lon, lat], ...] polygon boundary coordinates."""
        boundary_latlng = h3.cell_to_boundary(h3_index)
        # GeoJSON uses [longitude, latitude]
        coords = [[round(lon, 6), round(lat, 6)] for lat, lon in boundary_latlng]
        # Close the polygon loop if not closed
        if coords and coords[0] != coords[-1]:
            coords.append(coords[0])
        return coords

    @staticmethod
    def get_cell_geojson(h3_index: str, properties: dict[str, Any] | None = None) -> dict[str, Any]:
        """Generates a GeoJSON Feature for an H3 cell."""
        poly = H3Indexer.get_cell_polygon(h3_index)
        lat, lon = H3Indexer.get_centroid(h3_index)
        props = properties.copy() if properties else {}
        props.update({
            "h3_index": h3_index,
            "resolution": h3.get_resolution(h3_index),
            "latitude": round(lat, 6),
            "longitude": round(lon, 6),
        })
        return {
            "type": "Feature",
            "geometry": {
                "type": "Polygon",
                "coordinates": [poly]
            },
            "properties": props
        }

    @staticmethod
    def get_k_ring(h3_index: str, k: int = 1) -> list[str]:
        """Returns set of H3 cells within topological distance k (k-ring neighborhood)."""
        return list(h3.grid_disk(h3_index, k))

    @staticmethod
    def are_adjacent(cell_a: str, cell_b: str) -> bool:
        """Returns True if cell_a and cell_b share an edge (distance 1)."""
        return cell_b in h3.grid_disk(cell_a, 1)

    @staticmethod
    def get_parent(h3_index: str, parent_res: int) -> str:
        """Returns parent cell at coarser resolution."""
        return h3.cell_to_parent(h3_index, parent_res)

    @staticmethod
    def get_children(h3_index: str, child_res: int) -> list[str]:
        """Returns child cells at finer resolution."""
        return list(h3.cell_to_children(h3_index, child_res))
