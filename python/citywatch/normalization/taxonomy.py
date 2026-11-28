"""Complaint taxonomy mapping and coverage engine."""

import logging
from typing import Any

from citywatch.config import load_category_config

logger = logging.getLogger(__name__)

class TaxonomyMapper:
    """Classifies raw 311 complaint types and descriptors into canonical category families."""

    def __init__(self, city_id: str = "nyc"):
        self.config = load_category_config(city_id)
        self.exact_overrides: dict[str, str] = {
            k.upper().strip(): v for k, v in self.config.get("exact_overrides", {}).items()
        }
        self.families = self.config.get("category_families", [])
        self.unclassified_counts: dict[str, int] = {}
        self.classified_counts: dict[str, int] = {}

    def map_category(self, complaint_type: str | None, descriptor: str | None = None) -> tuple[str, str]:
        """Maps raw complaint type and optional descriptor to canonical (category_id, display_name)."""
        raw_type = (complaint_type or "").upper().strip()
        raw_desc = (descriptor or "").upper().strip()
        
        # 1. Check exact overrides on complaint_type
        if raw_type in self.exact_overrides:
            cat_id = self.exact_overrides[raw_type]
            self.classified_counts[cat_id] = self.classified_counts.get(cat_id, 0) + 1
            return cat_id, self._get_display_name(cat_id)
            
        # 2. Check exact overrides on descriptor
        if raw_desc in self.exact_overrides:
            cat_id = self.exact_overrides[raw_desc]
            self.classified_counts[cat_id] = self.classified_counts.get(cat_id, 0) + 1
            return cat_id, self._get_display_name(cat_id)

        combined_text = f"{raw_type} {raw_desc}"
        
        # 3. Rule-based pattern matching against category families
        for fam in self.families:
            cat_id = fam["id"]
            if cat_id == "other":
                continue
            for pattern in fam.get("patterns", []):
                if pattern in combined_text:
                    self.classified_counts[cat_id] = self.classified_counts.get(cat_id, 0) + 1
                    return cat_id, fam["name"]

        # 4. Fallback to 'other'
        self.unclassified_counts[raw_type] = self.unclassified_counts.get(raw_type, 0) + 1
        return "other", "Other"

    def _get_display_name(self, cat_id: str) -> str:
        for fam in self.families:
            if fam["id"] == cat_id:
                return fam["name"]
        return cat_id.capitalize()

    def get_coverage_report(self) -> dict[str, Any]:
        """Returns classification coverage statistics."""
        total_classified = sum(self.classified_counts.values())
        total_unclassified = sum(self.unclassified_counts.values())
        total = total_classified + total_unclassified
        return {
            "total_records": total,
            "classified_records": total_classified,
            "unclassified_records": total_unclassified,
            "coverage_ratio": round(total_classified / total, 4) if total > 0 else 1.0,
            "family_breakdown": self.classified_counts,
            "top_unclassified_types": sorted(
                self.unclassified_counts.items(), key=lambda x: x[1], reverse=True
            )[:15],
        }
