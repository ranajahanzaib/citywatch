"""Deterministic evidence-based anomaly explanation engine."""


class AnomalyExplainer:
    """Generates structured, factual natural-language explanations from computed statistics.
    
    Zero hallucination risk: strictly grounded in quantitative metrics and baseline bounds.
    """

    @staticmethod
    def explain_anomaly(
        category_name: str,
        entity_name: str,
        observed: float,
        expected: float,
        robust_z: float,
        severity_score: float,
        persistence_periods: int = 1,
        adjacent_cells_count: int = 1,
        citywide_factor: float = 1.0,
        data_quality: str = "sufficient",
    ) -> str:
        excess = observed - expected
        pct_increase = round((excess / max(expected, 1.0)) * 100)
        
        parts = []
        
        # 1. Primary deviation sentence
        if excess > 0:
            parts.append(
                f"{category_name}-related complaints in {entity_name} reached {int(observed)} "
                f"during the observation window, compared to an expected baseline of {expected:.1f} "
                f"(+{pct_increase}% excess, robust z={robust_z:.1f})."
            )
        else:
            parts.append(
                f"{category_name}-related complaints in {entity_name} registered at {int(observed)}, "
                f"tracking near expected baseline levels ({expected:.1f})."
            )

        # 2. Persistence context
        if persistence_periods > 1:
            parts.append(
                f"Elevated activity has persisted across {persistence_periods} consecutive reporting periods."
            )

        # 3. Spatial context
        if adjacent_cells_count > 1:
            parts.append(
                f"Statistical deviations extend across a contiguous cluster of {adjacent_cells_count} adjacent geographic cells."
            )
        elif adjacent_cells_count == 1:
            parts.append("The deviation is spatially concentrated within this individual cell.")

        # 4. Citywide comparison
        if citywide_factor > 1.25:
            parts.append(
                f"Citywide complaint volume for this category is also elevated ({int((citywide_factor - 1.0)*100)}% above normal), "
                f"indicating broader municipal conditions."
            )
        elif citywide_factor < 0.85:
            parts.append(
                "Citywide complaints for this category remain below normal, highlighting the localized nature of this signal."
            )

        # 5. Data quality qualification
        if data_quality == "marginal":
            parts.append(
                "Notice: Historical sample size for this cell is limited; predictive bounds carry wider uncertainty."
            )
        elif data_quality == "insufficient":
            parts.append(
                "Caution: Very sparse historical activity in this cell limits baseline reliability."
            )

        return " ".join(parts)
