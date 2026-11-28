"""Evaluation package."""
from citywatch.evaluation.backtest import BacktestFramework
from citywatch.evaluation.synthetic import InjectedAnomaly, SyntheticAnomalyInjector

__all__ = ["BacktestFramework", "InjectedAnomaly", "SyntheticAnomalyInjector"]
