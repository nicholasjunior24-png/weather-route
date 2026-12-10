
from decimal import Decimal

from routing.models import WeatherCheckpoint


# Risk priority: higher number means more dangerous.
RISK_PRIORITY = {
    "LOW": 1,
    "MODERATE": 2,
    "HIGH": 3,
    "SEVERE": 4,
    "NO_TRAVEL": 5,
}


def classify_wind(wind_mph):
    """Classify wind speed according to the assessment."""

    if wind_mph >= Decimal("55"):
        return "NO_TRAVEL"

    if wind_mph >= Decimal("45"):
        return "SEVERE"

    if wind_mph >= Decimal("35"):
        return "HIGH"

    if wind_mph >= Decimal("25"):
        return "MODERATE"

    return "LOW"


def classify_rain(rain_in_hr):
    """Classify rainfall intensity according to the assessment."""

    if rain_in_hr > Decimal("1.00"):
        return "NO_TRAVEL"

    if rain_in_hr >= Decimal("0.50"):
        return "SEVERE"

    if rain_in_hr >= Decimal("0.25"):
        return "HIGH"

    if rain_in_hr >= Decimal("0.10"):
        return "MODERATE"

    return "LOW"


def classify_snow(snow_in_hr):
    """Classify snowfall intensity according to the assessment."""

    if snow_in_hr > Decimal("3.00"):
        return "NO_TRAVEL"

    if snow_in_hr >= Decimal("2.00"):
        return "SEVERE"

    if snow_in_hr >= Decimal("1.00"):
        return "HIGH"

    if snow_in_hr >= Decimal("0.50"):
        return "MODERATE"

    return "LOW"


def evaluate_checkpoint_risk(checkpoint):
    """
    Evaluate weather risk and truck-load overrides
    for one weather checkpoint.
    """

    trip = checkpoint.route.trip
    load_weight = Decimal(str(trip.load_weight))

    wind = Decimal(str(checkpoint.wind_mph))
    rain = Decimal(str(checkpoint.rain_in_hr))
    snow = Decimal(str(checkpoint.snow_in_hr))

    # Classify each weather measurement independently.
    wind_risk = classify_wind(wind)
    rain_risk = classify_rain(rain)
    snow_risk = classify_snow(snow)

    risks = [wind_risk, rain_risk, snow_risk]

    reasons = [
        f"Wind: {wind} mph ({wind_risk})",
        f"Rain: {rain} in/hr ({rain_risk})",
        f"Snow: {snow} in/hr ({snow_risk})",
    ]

    # Apply truck-load overrides to wind conditions.
    if Decimal("45") <= wind < Decimal("55") and load_weight > Decimal("30000"):
        risks.append("NO_TRAVEL")
        reasons.append(
            f"Load override: {load_weight} lb exceeds 30,000 lb "
            "with wind between 45 and 54 mph."
        )

    elif Decimal("35") <= wind < Decimal("45") and load_weight > Decimal("40000"):
        risks.append("SEVERE")
        reasons.append(
            f"Load override: {load_weight} lb exceeds 40,000 lb "
            "with wind between 35 and 44 mph."
        )

    # Select the highest applicable risk.
    final_risk = max(
        risks,
        key=lambda risk: RISK_PRIORITY[risk],
    )

    checkpoint.risk_level = final_risk
    checkpoint.risk_reason = " | ".join(reasons)

    checkpoint.save(
        update_fields=[
            "risk_level",
            "risk_reason",
        ]
    )

    return checkpoint


def evaluate_route_checkpoints(route):
    checkpoints = (
        route.checkpoints
        .select_related("route__trip")
        .order_by("sequence")
    )

    results = []

    for checkpoint in checkpoints:

        # Do not calculate risk when weather is unavailable.
        if checkpoint.risk_reason.startswith(
            ("Weather data pending", "Weather unavailable")
        ):
            continue

        results.append(evaluate_checkpoint_risk(checkpoint))

    return results
