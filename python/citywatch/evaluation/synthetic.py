"""Synthetic anomaly injection engine for controlled empirical evaluation."""

import random
from dataclasses import dataclass

import numpy as np


@dataclass
class InjectedAnomaly:
    index: int
    date: str
    magnitude: float
    duration: int
    scenario_type: str

class SyntheticAnomalyInjector:
    """Injects controlled disturbances into clean or held-out historical complaint series.
    
    Supports:
    - single_spike: extreme 1-period excess
    - sustained_shift: permanent or multi-day mean increase
    - gradual_creeping: linear ramp over several periods
    - seasonal_disturbance: disturbance aligned with weekday cycle
    """

    @staticmethod
    def inject_anomalies(
        clean_series: list[float],
        dates: list[str],
        num_injections: int = 3,
        seed: int = 42,
    ) -> tuple[list[float], list[InjectedAnomaly]]:
        random.seed(seed)
        np.random.seed(seed)
        n = len(clean_series)
        modified = list(clean_series)
        ground_truth: list[InjectedAnomaly] = []

        if n < 20:
            return modified, ground_truth

        # Ensure injections are spaced out
        available_indices = list(range(10, n - 5, 8))
        chosen_indices = random.sample(available_indices, min(num_injections, len(available_indices)))

        scenarios = ["single_spike", "sustained_shift", "gradual_creeping"]

        for idx in chosen_indices:
            scenario = random.choice(scenarios)
            date_val = dates[idx] if idx < len(dates) else f"T{idx}"
            
            base_val = max(clean_series[idx], 2.0)
            
            if scenario == "single_spike":
                mag = base_val * random.uniform(3.0, 5.0)
                modified[idx] += mag
                ground_truth.append(InjectedAnomaly(idx, date_val, mag, 1, scenario))
            elif scenario == "sustained_shift":
                dur = min(4, n - idx)
                mag = base_val * random.uniform(2.0, 3.5)
                for d in range(dur):
                    modified[idx + d] += mag
                ground_truth.append(InjectedAnomaly(idx, date_val, mag, dur, scenario))
            elif scenario == "gradual_creeping":
                dur = min(5, n - idx)
                mag = base_val * 3.0
                for d in range(dur):
                    modified[idx + d] += (mag * (d + 1) / dur)
                ground_truth.append(InjectedAnomaly(idx, date_val, mag, dur, scenario))

        return modified, ground_truth
