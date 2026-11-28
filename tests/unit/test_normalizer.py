"""Unit tests for normalization, timestamps, and taxonomy mapping."""

from citywatch.normalization.normalizer import DataNormalizer
from citywatch.normalization.taxonomy import TaxonomyMapper


def test_taxonomy_mapper_exact_and_pattern():
    mapper = TaxonomyMapper()
    
    # Exact match
    cat_id, _ = mapper.map_category("HEAT/HOT WATER", "ENTIRE BUILDING")
    assert cat_id == "housing"
    
    # Pattern match
    cat_id, _ = mapper.map_category("Noise - Commercial", "Banging/Pounding")
    assert cat_id == "noise"

    # Water leak
    cat_id, _display = mapper.map_category("Water Leak", "Heavy Water Leak")
    assert cat_id == "water"

def test_data_normalizer_timezone_and_coords():
    normalizer = DataNormalizer("nyc")
    raw = {
        "unique_key": "TEST-101",
        "created_date": "2026-11-28T14:30:00.000",
        "agency": "DEP",
        "complaint_type": "Water System",
        "descriptor": "Dirty Water",
        "borough": "MANHATTAN",
        "latitude": "40.7549",
        "longitude": "-73.9840",
    }
    norm = normalizer.normalize_record(raw)
    assert norm is not None
    assert norm.request_id == "TEST-101"
    assert norm.normalized_category == "water"
    assert norm.has_valid_coords is True
    assert norm.borough == "MANHATTAN"
    assert norm.calendar_date == "2026-11-28"
    assert norm.hour_of_day == 14
