
import os
import requests

from django.core.exceptions import ImproperlyConfigured


TOMTOM_ROUTING_URL = (
    "https://api.tomtom.com/routing/1/calculateRoute/"
)


def calculate_truck_routes(
    origin_latitude,
    origin_longitude,
    destination_latitude,
    destination_longitude,
):
    """
    Request alternative truck routes from TomTom.

    Returns structured route information including:
    distance, duration and route geometry.
    """

    api_key = os.getenv("TOMTOM_API_KEY")

    if not api_key:
        raise ImproperlyConfigured(
            "TOMTOM_API_KEY is missing from environment variables."
        )

    coordinates = (
        f"{origin_latitude},{origin_longitude}:"
        f"{destination_latitude},{destination_longitude}"
    )

    url = f"{TOMTOM_ROUTING_URL}{coordinates}/json"

    params = {
        "key": api_key,
        "travelMode": "truck",
        "maxAlternatives": 5,
        "routeType": "fastest",
        "traffic": "false",
    }

    response = requests.get(
        url,
        params=params,
        timeout=30,
    )

    response.raise_for_status()

    data = response.json()

    routes = []

    for index, route in enumerate(data.get("routes", []), start=1):

        summary = route["summary"]

        # Convert route geometry into latitude/longitude pairs.
        geometry = []

        for leg in route.get("legs", []):
            for point in leg.get("points", []):
                geometry.append([
                    point["longitude"],
                    point["latitude"],
                ])

        routes.append({
            "provider_route_id": str(index),
            "distance_miles": (
                summary["lengthInMeters"] / 1609.344
            ),
            "duration_seconds": (
                summary["travelTimeInSeconds"]
            ),
            "geometry": geometry,
        })

    return routes
