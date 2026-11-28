"""Spatial statistics package."""
from citywatch.spatial.getis_ord import GetisOrdGiStar
from citywatch.spatial.moran import SpatialAutocorrelation

__all__ = ["GetisOrdGiStar", "SpatialAutocorrelation"]
