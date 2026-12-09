
import math
from decimal import Decimal
from datetime import timedelta

from django.db import transaction

from routing.models import WeatherCheckpoint


EARTH_RADIUS_MILES = 3958.8


def calculate_distance_miles(point_a, point_b):
    """
    Calculate distance between two coordinates using the Haversine formula.

    Coordinates are stored as [longitude, latitude].
    """

    lon1, lat1 = point_a
    lon2, lat2 = point_b

    lat1 = math.radians(lat1)
    lat2 = math.radians(lat2)

    delta_lat = lat2 - lat1
    delta_lon = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(delta_lon / 2) ** 2
    )

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return EARTH_RADIUS_MILES * c


def interpolate_coordinate(point_a, point_b, fraction):
    """
    Find a coordinate between two points.
    """

    longitude = (
        point_a[0]
        + (point_b[0] - point_a[0]) * fraction
    )

    latitude = (
        point_a[1]
        + (point_b[1] - point_a[1]) * fraction
    )

    return longitude, latitude


def get_checkpoint_coordinates(geometry, interval_miles, route_distance):
    """
    Find coordinates at regular distance intervals along a route.

    Always includes the starting point and destination.
    """

    if not geometry or len(geometry) < 2:
        raise ValueError("Route geometry must contain at least two points.")

    if interval_miles <= 0:
        raise ValueError("Checkpoint interval must be greater than zero.")

    # Calculate the distance between every pair of geometry points.
    segment_distances = []
    total_geometry_distance = 0

    for index in range(len(geometry) - 1):
        distance = calculate_distance_miles(
            geometry[index],
            geometry[index + 1],
        )

        segment_distances.append(distance)
        total_geometry_distance += distance

    if total_geometry_distance == 0:
        raise ValueError("Route geometry has no measurable distance.")

    # Create checkpoint distances: 0, 25, 50, etc.
    target_distances = []
    current_distance = 0.0

    while current_distance < route_distance:
        target_distances.append(current_distance)
        current_distance += interval_miles

    # Always include the destination.
    target_distances.append(route_distance)

    checkpoints = []

    for target_distance in target_distances:

        if target_distance == 0:
            checkpoints.append({
                "distance": 0.0,
                "longitude": geometry[0][0],
                "latitude": geometry[0][1],
            })
            continue

        # Convert TomTom route distance into a position
        # along the geometry.
        geometry_target = (
            target_distance / route_distance
        ) * total_geometry_distance

        accumulated_distance = 0.0

        for index, segment_distance in enumerate(segment_distances):

            next_distance = accumulated_distance + segment_distance

            if next_distance >= geometry_target:

                if segment_distance == 0:
                    fraction = 0
                else:
                    fraction = (
                        geometry_target - accumulated_distance
                    ) / segment_distance

                longitude, latitude = interpolate_coordinate(
                    geometry[index],
                    geometry[index + 1],
                    fraction,
                )

                checkpoints.append({
                    "distance": target_distance,
                    "longitude": longitude,
                    "latitude": latitude,
                })

                break

            accumulated_distance = next_distance

    return checkpoints


@transaction.atomic
def generate_checkpoints_for_route(route, interval_miles=25):
    """
    Generate and save weather checkpoints for one route.
    """

    route_distance = float(route.distance_miles)

    checkpoint_locations = get_checkpoint_coordinates(
        geometry=route.geometry,
        interval_miles=interval_miles,
        route_distance=route_distance,
    )

    # Re-running the generator replaces checkpoints for this route.
    WeatherCheckpoint.objects.filter(route=route).delete()

    saved_checkpoints = []

    for sequence, location in enumerate(checkpoint_locations, start=1):

        distance = location["distance"]

        # Estimate arrival time proportionally to route progress.
        travel_fraction = distance / route_distance

        estimated_seconds = (
            route.duration_seconds * travel_fraction
        )

        estimated_arrival = (
            route.trip.departure_time
            + timedelta(seconds=estimated_seconds)
        )

        checkpoint = WeatherCheckpoint.objects.create(
            route=route,
            sequence=sequence,
            distance_from_origin_miles=Decimal(str(distance)),
            latitude=Decimal(str(location["latitude"])),
            longitude=Decimal(str(location["longitude"])),
            estimated_arrival=estimated_arrival,
            risk_reason="Weather data pending; risk not yet evaluated.",
        )

        saved_checkpoints.append(checkpoint)

    return saved_checkpoints
