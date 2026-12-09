
from decimal import Decimal

from django.db import transaction

from routing.models import Trip, Route
from routing.services.tomtom import calculate_truck_routes


@transaction.atomic
def generate_and_save_routes(
    trip_id,
    origin_latitude,
    origin_longitude,
    destination_latitude,
    destination_longitude,
):
    """
    Generate truck routes using TomTom and save them
    against an existing Trip in PostgreSQL.
    """

    trip = Trip.objects.get(pk=trip_id)

    tomtom_routes = calculate_truck_routes(
        origin_latitude=origin_latitude,
        origin_longitude=origin_longitude,
        destination_latitude=destination_latitude,
        destination_longitude=destination_longitude,
    )

    saved_routes = []

    for route_data in tomtom_routes:

        provider_id = (
            f"tomtom-{route_data['provider_route_id']}"
        )

        route, created = Route.objects.update_or_create(
            trip=trip,
            provider_route_id=provider_id,
            defaults={
                "distance_miles": Decimal(
                    str(route_data["distance_miles"])
                ),
                "duration_seconds": route_data["duration_seconds"],
                "geometry": route_data["geometry"],
            },
        )

        saved_routes.append(route)

    return saved_routes
