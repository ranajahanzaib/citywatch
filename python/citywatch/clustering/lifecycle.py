"""Emerging event lifecycle tracking."""

from typing import Literal

EventLifecycleState = Literal["candidate", "emerging", "persistent", "declining", "returned_to_baseline"]

class EventLifecycleManager:
    """Manages the progressive state machine of an emerging urban signal."""

    @staticmethod
    def determine_lifecycle(
        duration_periods: int,
        latest_excess: float,
        peak_excess: float,
        is_latest_anomalous: bool,
        cell_count: int,
    ) -> EventLifecycleState:
        """Determines event lifecycle state:
        
        Candidate -> Emerging -> Persistent -> Declining -> Returned to baseline
        """
        if not is_latest_anomalous or latest_excess <= 0.0:
            return "returned_to_baseline"

        if latest_excess < (0.5 * peak_excess) and duration_periods >= 3:
            return "declining"

        if duration_periods >= 4:
            return "persistent"

        if duration_periods >= 2 or cell_count >= 2:
            return "emerging"

        return "candidate"
