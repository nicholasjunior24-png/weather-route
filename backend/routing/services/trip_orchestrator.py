

import time
import requests
from time import perf_counter

from routing.services.route_persistence import generate_and_save_routes
from routing.services.checkpoint_generator import generate_checkpoints_for_route
from routing.services.weather import fetch_weather_for_checkpoints
from routing.services.risk_engine import evaluate_route_checkpoints
from routing.services.route_evaluator import evaluate_trip_routes


def fetch_weather_with_retries(checkpoints, max_attempts=3):
    """
    Retry only temporary network failures.

    Do not retry HTTP 429 responses because they may indicate
    API quota exhaustion.
    """

    for attempt in range(1, max_attempts + 1):
        try:
            return fetch_weather_for_checkpoints(checkpoints)

        except requests.exceptions.HTTPError as error:

            # Do not retry HTTP errors such as 429 or 403.
            raise

        except requests.exceptions.RequestException:

            if attempt == max_attempts:
                raise

            time.sleep(attempt * 2)


def process_trip(
    trip,
    origin_latitude,
    origin_longitude,
    destination_latitude,
    destination_longitude,
    interval_miles=25,
):
    """
    Run or resume the complete weather-aware routing workflow.
    Retrieves weather for all routes in one batch.
    """

    if not trip.pk:
        raise ValueError("The trip must be saved before processing.")

    start_time = perf_counter()

    print("\n========== TRIP PROCESSING STARTED ==========")

    # 1. Generate or reuse existing routes.
    route_start = perf_counter()

    routes = list(trip.routes.all().order_by("id"))

    if not routes:
        routes = generate_and_save_routes(
            trip_id=trip.id,
            origin_latitude=origin_latitude,
            origin_longitude=origin_longitude,
            destination_latitude=destination_latitude,
            destination_longitude=destination_longitude,
        )

    if not routes:
        raise ValueError("TomTom did not return any routes.")

    route_generation_time = perf_counter() - route_start

    print(
        f"Route generation completed in "
        f"{route_generation_time:.2f} seconds"
    )
    print(f"Routes available: {len(routes)}")

    # 2. Generate checkpoints and collect pending weather requests.
    weather_start = perf_counter()

    checkpoint_generation_time = 0
    total_checkpoints = 0
    pending_checkpoints = []
    route_checkpoint_sets = []

    for route in routes:

        checkpoint_start = perf_counter()

        if not route.checkpoints.exists():
            generate_checkpoints_for_route(
                route,
                interval_miles=interval_miles,
            )

        checkpoint_generation_time += (
            perf_counter() - checkpoint_start
        )

        checkpoints = list(
            route.checkpoints.all().order_by("sequence")
        )

        if not checkpoints:
            raise ValueError(
                f"No checkpoints were generated for route {route.id}."
            )

        total_checkpoints += len(checkpoints)

        route_checkpoint_sets.append((route, checkpoints))

        pending_checkpoints.extend([
            checkpoint
            for checkpoint in checkpoints
            if checkpoint.risk_reason.startswith(
                "Weather data pending"
            )
        ])

    # 3. Retrieve all pending weather in ONE batch.
    weather_request_count = 0

    if pending_checkpoints:
        print(
            f"Retrieving weather for "
            f"{len(pending_checkpoints)} checkpoints..."
        )

        try:
            fetch_weather_with_retries(pending_checkpoints)
            weather_request_count = 1

        except Exception as error:
            print(
                f"WARNING: Weather retrieval failed: {error}"
            )

            for checkpoint in pending_checkpoints:
                checkpoint.risk_reason = (
                    f"Weather unavailable: {error}"
                )

                checkpoint.save(
                    update_fields=["risk_reason"]
                )
    weather_processing_time = perf_counter() - weather_start

    print(
        f"Checkpoint generation completed in "
        f"{checkpoint_generation_time:.2f} seconds"
    )
    print(
        f"Weather processing completed in "
        f"{weather_processing_time:.2f} seconds"
    )
    print(f"Weather requests made: {weather_request_count}")
    print(f"Total checkpoints: {total_checkpoints}")

    # 4. Evaluate risk for each route.
    risk_start = perf_counter()

    for route, checkpoints in route_checkpoint_sets:
        evaluate_route_checkpoints(route)

    risk_evaluation_time = perf_counter() - risk_start

    print(
        f"Risk evaluation completed in "
        f"{risk_evaluation_time:.2f} seconds"
    )

    # 5. Rank all routes.
    ranking_start = perf_counter()

    ranked_routes = evaluate_trip_routes(trip)

    ranking_time = perf_counter() - ranking_start

    print(
        f"Route ranking completed in "
        f"{ranking_time:.2f} seconds"
    )

    trip.refresh_from_db()

    total_time = perf_counter() - start_time

    print("---------------------------------------------")
    print(f"TOTAL PROCESSING TIME: {total_time:.2f} seconds")
    print("========== TRIP PROCESSING COMPLETED ==========\n")

    return trip, ranked_routes



