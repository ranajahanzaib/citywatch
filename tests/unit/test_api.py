"""Unit tests for FastAPI endpoints."""

from citywatch_api.main import app
from fastapi.testclient import TestClient

client = TestClient(app)

def test_health():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data

def test_cities():
    response = client.get("/api/v1/cities")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert data[0]["id"] == "nyc"

def test_city_overview():
    response = client.get("/api/v1/cities/nyc/overview")
    assert response.status_code == 200
    data = response.json()
    assert data["city_id"] == "nyc"
    assert "total_complaints_30d" in data
    assert "top_categories" in data

def test_categories():
    response = client.get("/api/v1/categories")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 5

def test_events():
    response = client.get("/api/v1/events")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

def test_hexagons():
    response = client.get("/api/v1/map/hexagons?resolution=8")
    assert response.status_code == 200
    data = response.json()
    assert "hexagons" in data
    assert "total_cells" in data

def test_boundaries():
    response = client.get("/api/v1/map/boundaries")
    assert response.status_code == 200
    data = response.json()
    assert data["type"] == "FeatureCollection"
    assert len(data["features"]) >= 10
