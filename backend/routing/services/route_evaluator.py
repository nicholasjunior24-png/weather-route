
from decimal import Decimal

from django.db import transaction

from routing.models import Route


# Numeric values used to calculate weighted average risk.
RISK_SCORES = {
    "LOW": Decimal("1"),
    "MODERATE": Decimal("2"),
    "HIGH": Decimal("3"),
    "SEVERE": Decimal("4"),
    "NO_TRAVEL": Decimal("5"),
}


def calculate_route_metrics(route):
    """
    Calculate risk exposure across the full route.

    Each checkpoint represents the part of the route closest
    to that checkpoint. Boundaries fall halfway between
    neighboring checkpoint distances.
    """

    checkpoints = list(
        route.checkpoints.all().order_by(
            "distance_from_origin_miles"
        )
    )

    if not checkpoints:
        raise ValueError(
            f"Route {route.id} has no weather checkpoints."
        )

        # Check whether any checkpoint lacks a weather assessment.
    weather_unavailable = any(
        checkpoint.risk_reason.startswith(
            ("Weather data pending", "Weather unavailable")
        )
        for checkpoint in checkpoints
    )

    if weather_unavailable:
        # Do not calculate risk metrics from default zero values.
        route.severe_miles = Decimal("0")
        route.high_miles = Decimal("0")
        route.average_risk_score = Decimal("0")

        route.save(
            update_fields=[
                "severe_miles",
                "high_miles",
                "average_risk_score",
            ]
        )

        return route

    route_distance = Decimal(str(route.distance_miles))

    severe_miles = Decimal("0")
    high_miles = Decimal("0")
    weighted_risk_total = Decimal("0")

    for index, checkpoint in enumerate(checkpoints):

        checkpoint_distance = Decimal(
            str(checkpoint.distance_from_origin_miles)
        )

        # Determine the beginning of this checkpoint's section.
        if index == 0:
            section_start = Decimal("0")
        else:
            previous_distance = Decimal(
                str(checkpoints[index - 1].distance_from_origin_miles)
            )

            section_start = (
                previous_distance + checkpoint_distance
            ) / Decimal("2")

        # Determine the end of this checkpoint's section.
        if index == len(checkpoints) - 1:
            section_end = route_distance
        else:
            next_distance = Decimal(
                str(checkpoints[index + 1].distance_from_origin_miles)
            )

            section_end = (
                checkpoint_distance + next_distance
            ) / Decimal("2")

        represented_miles = section_end - section_start

        if represented_miles < 0:
            raise ValueError(
                f"Invalid checkpoint order for route {route.id}."
            )

        risk = checkpoint.risk_level

        # Count NO_TRAVEL exposure as severe exposure too.
        if risk in ["SEVERE", "NO_TRAVEL"]:
            severe_miles += represented_miles

        elif risk == "HIGH":
            high_miles += represented_miles

        weighted_risk_total += (
            RISK_SCORES[risk] * represented_miles
        )

    if route_distance <= 0:
        raise ValueError("Route distance must be greater than zero.")

    average_risk = weighted_risk_total / route_distance

    route.severe_miles = severe_miles.quantize(Decimal("0.01"))
    route.high_miles = high_miles.quantize(Decimal("0.01"))
    route.average_risk_score = average_risk.quantize(
        Decimal("0.01")
    )

    route.save(
        update_fields=[
            "severe_miles",
            "high_miles",
            "average_risk_score",
        ]
    )

    return route


@transaction.atomic
def evaluate_trip_routes(trip):
    """
    Calculate metrics for every route belonging to a trip,
    then rank routes using the assessment's priority order.
    """

    routes = list(
        Route.objects.filter(trip=trip).order_by("id")
    )

    if not routes:
        raise ValueError("This trip has no generated routes.")

    # First calculate metrics for every route.
    for route in routes:
        calculate_route_metrics(route)

    # Sort using the assessment's exact ranking priorities.
        ranked_routes = sorted(
        routes,
        key=lambda route: (
            route.checkpoints.filter(
                risk_reason__startswith="Weather unavailable"
            ).exists(),
            route.severe_miles,
            route.high_miles,
            route.average_risk_score,
            route.duration_seconds,
        ),
    )

    # Save recommendation ranks.
    for rank, route in enumerate(ranked_routes, start=1):

        route.recommendation_rank = rank
        route.is_recommended = (rank == 1)

        route.save(
            update_fields=[
                "recommendation_rank",
                "is_recommended",
            ]
        )

    return ranked_routes
