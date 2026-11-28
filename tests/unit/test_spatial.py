"""Unit tests for spatial indexing and spatial autocorrelation."""

import numpy as np
from citywatch.geospatial.h3_indexer import H3Indexer
from citywatch.spatial.getis_ord import GetisOrdGiStar
from citywatch.spatial.moran import SpatialAutocorrelation


def test_h3_indexer_roundtrip():
    lat, lon = 40.7549, -73.9840
    cells = H3Indexer.compute_all_resolutions(lat, lon)
    assert "h3_res8" in cells
    centroid_lat, centroid_lon = H3Indexer.get_centroid(cells["h3_res8"])
    assert abs(centroid_lat - lat) < 0.01
    assert abs(centroid_lon - lon) < 0.01

def test_h3_neighbors_adjacency():
    lat, lon = 40.7549, -73.9840
    c1 = H3Indexer.latlng_to_h3(lat, lon, 8)
    ring = H3Indexer.get_k_ring(c1, 1)
    assert len(ring) == 7  # 1 center + 6 hexagonal neighbors
    for n in ring:
        assert H3Indexer.are_adjacent(c1, n)

def test_global_moran_i_clustered():
    # 4 cells in cluster
    cells = [H3Indexer.latlng_to_h3(40.75 + i*0.002, -73.98, 8) for i in range(5)]
    W = SpatialAutocorrelation.compute_spatial_weights_h3(cells)
    # Similar high values together
    vals = np.array([20.0, 22.0, 19.0, 21.0, 18.0])
    res = SpatialAutocorrelation.global_moran_i(vals, W, permutations=99)
    assert "moran_i" in res
    assert "p_value" in res

def test_getis_ord_gi_star():
    center = H3Indexer.latlng_to_h3(40.75, -73.98, 8)
    cells = list(H3Indexer.get_k_ring(center, 1))[:5]
    W = SpatialAutocorrelation.compute_spatial_weights_h3(cells)
    vals = np.array([50.0, 48.0, 52.0, 10.0, 8.0])
    gi_res = GetisOrdGiStar.compute_gi_star(vals, W)
    assert len(gi_res) == 5
    # The high cluster cells should have positive Gi* z-score
    assert gi_res[0]["gi_z_score"] > 0 or gi_res[1]["gi_z_score"] > 0
