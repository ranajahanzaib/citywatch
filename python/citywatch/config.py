"""Configuration loader for CityWatch."""

import json
from pathlib import Path
from typing import Any

CONFIGS_DIR = Path(__file__).resolve().parent.parent.parent / "configs"
DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"

def load_city_config(city_id: str = "nyc") -> dict[str, Any]:
    config_path = CONFIGS_DIR / "cities" / f"{city_id}.json"
    if not config_path.exists():
        raise FileNotFoundError(f"City configuration not found: {config_path}")
    with open(config_path, "r", encoding="utf-8") as f:
        return json.load(f)

def load_category_config(city_id: str = "nyc") -> dict[str, Any]:
    config_path = CONFIGS_DIR / "categories" / f"{city_id}_311.json"
    if not config_path.exists():
        # Fallback to general nyc_311
        config_path = CONFIGS_DIR / "categories" / "nyc_311.json"
    if not config_path.exists():
        raise FileNotFoundError(f"Category configuration not found: {config_path}")
    with open(config_path, "r", encoding="utf-8") as f:
        return json.load(f)

def load_detection_config(config_name: str = "default") -> dict[str, Any]:
    config_path = CONFIGS_DIR / "detection" / f"{config_name}.json"
    if not config_path.exists():
        raise FileNotFoundError(f"Detection configuration not found: {config_path}")
    with open(config_path, "r", encoding="utf-8") as f:
        return json.load(f)
