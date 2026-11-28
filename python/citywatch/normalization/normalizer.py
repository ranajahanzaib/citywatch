"""Data normalizer for converting raw 311 records to canonical schemas."""

import logging
from datetime import UTC, datetime
from typing import Any
from zoneinfo import ZoneInfo

from citywatch.config import load_city_config
from citywatch.models import NormalizedServiceRequest
from citywatch.normalization.taxonomy import TaxonomyMapper
from dateutil import parser as date_parser

logger = logging.getLogger(__name__)

class DataNormalizer:
    """Normalizes raw municipal service records into canonical validated schema."""

    def __init__(self, city_id: str = "nyc"):
        self.city_id = city_id
        self.city_config = load_city_config(city_id)
        self.tz_name = self.city_config.get("timezone", "America/New_York")
        self.local_tz = ZoneInfo(self.tz_name)
        self.bounds = self.city_config["coordinates"]["bounds"]  # [min_lon, min_lat, max_lon, max_lat]
        self.taxonomy = TaxonomyMapper(city_id)
        
        # Valid borough mappings
        self.valid_boroughs = {
            "MANHATTAN": "MANHATTAN",
            "BROOKLYN": "BROOKLYN",
            "QUEENS": "QUEENS",
            "BRONX": "BRONX",
            "STATEN ISLAND": "STATEN ISLAND",
        }

    def parse_timestamp(self, ts_str: str | None) -> tuple[datetime | None, datetime | None]:
        """Parses raw timestamp string and returns (utc_dt, local_dt).
        
        Socrata timestamps for NYC 311 are recorded in local Eastern civil time.
        """
        if not ts_str:
            return None, None
            
        try:
            # Handle standard Socrata ISO format: YYYY-MM-DDTHH:MM:SS.sss
            dt = date_parser.parse(ts_str)
            if dt.tzinfo is None:
                # Interpret as local NYC civil time
                local_dt = dt.replace(tzinfo=self.local_tz)
                utc_dt = local_dt.astimezone(UTC)
            else:
                utc_dt = dt.astimezone(UTC)
                local_dt = dt.astimezone(self.local_tz)
            return utc_dt, local_dt
        except Exception as e:  # noqa: BLE001
            logger.debug(f"Failed to parse timestamp '{ts_str}': {e}")
            return None, None

    def validate_coordinates(self, lat: float | None, lon: float | None) -> tuple[bool, list[str]]:
        """Validates geographic coordinates against bounds and coordinate sanity."""
        flags = []
        if lat is None or lon is None:
            flags.append("MISSING_COORDINATES")
            return False, flags

        # Check if swapped (e.g. lat negative or lon positive)
        if lon > 0 and lat < 0:
            flags.append("SWAPPED_COORDINATES")
            lat, lon = lon, lat

        # Check coordinate range sanity
        if not (-90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0):
            flags.append("COORDINATES_OUT_OF_GLOBAL_RANGE")
            return False, flags

        # Check against NYC bounding box
        min_lon, min_lat, max_lon, max_lat = self.bounds
        if not (min_lat <= lat <= max_lat and min_lon <= lon <= max_lon):
            flags.append("COORDINATES_OUTSIDE_CITY_BOUNDS")
            return False, flags

        return True, flags

    def normalize_record(self, raw: dict[str, Any]) -> NormalizedServiceRequest | None:
        """Transforms a raw 311 JSON record into a NormalizedServiceRequest."""
        req_id = str(raw.get("unique_key") or raw.get("id") or "")
        if not req_id:
            return None

        quality_flags = []
        
        # 1. Timestamps
        created_raw = raw.get("created_date")
        created_utc, created_local = self.parse_timestamp(created_raw)
        if not created_utc or not created_local:
            quality_flags.append("INVALID_CREATED_DATE")
            # Fallback to current UTC if critical
            created_utc = datetime.now(UTC)
            created_local = created_utc.astimezone(self.local_tz)

        # Check future timestamp
        if created_utc > datetime.now(UTC):
            quality_flags.append("FUTURE_TIMESTAMP")

        closed_raw = raw.get("closed_date")
        closed_utc, _ = self.parse_timestamp(closed_raw)

        # 2. Coordinates
        lat_val = None
        lon_val = None
        try:
            if raw.get("latitude") is not None:
                lat_val = float(raw["latitude"])
            if raw.get("longitude") is not None:
                lon_val = float(raw["longitude"])
        except (ValueError, TypeError):
            quality_flags.append("MALFORMED_COORDINATES")

        has_valid_coords, coord_flags = self.validate_coordinates(lat_val, lon_val)
        quality_flags.extend(coord_flags)

        # 3. Category & Taxonomy
        complaint_type = raw.get("complaint_type") or raw.get("problem") or "Unspecified"
        descriptor = raw.get("descriptor") or raw.get("problem_detail") or ""
        norm_cat, _ = self.taxonomy.map_category(complaint_type, descriptor)
        if norm_cat == "other":
            quality_flags.append("UNCLASSIFIED_CATEGORY")

        # 4. Borough
        raw_borough = str(raw.get("borough") or "").upper().strip()
        borough = self.valid_boroughs.get(raw_borough)
        if not borough and raw_borough != "UNSPECIFIED":
            quality_flags.append(f"UNRECOGNIZED_BOROUGH:{raw_borough}")

        return NormalizedServiceRequest(
            request_id=req_id,
            city_id=self.city_id,
            source_dataset="erm2-nwe9",
            created_at_utc=created_utc,
            created_at_local=created_local,
            closed_at_utc=closed_utc,
            calendar_date=created_local.strftime("%Y-%m-%d"),
            hour_of_day=created_local.hour,
            day_of_week=created_local.weekday(),
            agency=str(raw.get("agency") or "UNKNOWN").upper(),
            raw_category=str(complaint_type),
            raw_descriptor=str(descriptor),
            normalized_category=norm_cat,
            latitude=lat_val if has_valid_coords else None,
            longitude=lon_val if has_valid_coords else None,
            has_valid_coords=has_valid_coords,
            borough=borough,
            status=str(raw.get("status") or "Open"),
            quality_flags=quality_flags,
        )
