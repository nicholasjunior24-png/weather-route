import logging

logger = logging.getLogger(__name__)

from datetime import datetime, timezone
from decimal import Decimal

import requests

from django.core.exceptions import ValidationError


OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"


def fetch_weather_for_checkpoints(checkpoints):
    """
    Retrieve weather forecasts for multiple checkpoints in one request.

    Each checkpoint is matched to the hourly forecast closest to its
    estimated arrival time.

    Open-Meteo units:
    - Wind: km/h
    - Rain: mm
    - Snowfall: cm

    Database units:
    - Wind: mph
    - Rain: inches/hour
    - Snowfall: inches/hour
    """

    checkpoints = list(checkpoints)

    if not checkpoints:
        return []

    latitudes = [
        float(checkpoint.latitude)
        for checkpoint in checkpoints
    ]

    longitudes = [
        float(checkpoint.longitude)
        for checkpoint in checkpoints
    ]

    params = {
        "latitude": ",".join(str(value) for value in latitudes),
        "longitude": ",".join(str(value) for value in longitudes),
        "hourly": "wind_speed_10m,rain,snowfall",
        "timezone": "UTC",
        "forecast_days": 3,
    }
    response = requests.get(
    OPEN_METEO_URL,
    params=params,
    timeout=45,
)

    if not response.ok:
        logger.error(
            "Open-Meteo HTTP error: %s | Response: %s",
            response.status_code,
            response.text[:1000],
        )

        logger.error(
            "Open-Meteo Retry-After: %s",
            response.headers.get("Retry-After"),
        )

        response.raise_for_status()

    data = response.json()

    # Multiple coordinates return a list of forecast objects.
    # A single coordinate may return one forecast object.
    if isinstance(data, dict):
        forecasts = [data]
    else:
        forecasts = data

    if len(forecasts) != len(checkpoints):
        raise ValidationError(
            "Open-Meteo returned an unexpected number of forecasts."
        )

    updated_checkpoints = []

    for checkpoint, forecast in zip(checkpoints, forecasts):

        hourly = forecast.get("hourly", {})

        times = hourly.get("time", [])
        wind_speeds = hourly.get("wind_speed_10m", [])
        rainfall = hourly.get("rain", [])
        snowfall = hourly.get("snowfall", [])

        if not times:
            raise ValidationError(
                f"No hourly forecasts returned for checkpoint "
                f"{checkpoint.sequence}."
            )

        if not (
            len(times) == len(wind_speeds)
            == len(rainfall) == len(snowfall)
        ):
            raise ValidationError(
                f"Incomplete weather data for checkpoint "
                f"{checkpoint.sequence}."
            )

        arrival_time = checkpoint.estimated_arrival

        if arrival_time.tzinfo is None:
            raise ValidationError(
                "Checkpoint arrival time must be timezone-aware."
            )

        nearest_index = min(
            range(len(times)),
            key=lambda index: abs(
                (
                    datetime.fromisoformat(times[index]).replace(
                        tzinfo=timezone.utc
                    ) - arrival_time
                ).total_seconds()
            ),
        )

        forecast_time = datetime.fromisoformat(
            times[nearest_index]
        ).replace(tzinfo=timezone.utc)

        difference_seconds = abs(
            (forecast_time - arrival_time).total_seconds()
        )

        if difference_seconds > 3600:
            raise ValidationError(
                f"No suitable hourly forecast is available near "
                f"checkpoint {checkpoint.sequence}'s arrival time."
            )

        # Convert Open-Meteo units to assessment units.
        wind_mph = wind_speeds[nearest_index] * 0.621371
        rain_inches = rainfall[nearest_index] * 0.0393701
        snow_inches = snowfall[nearest_index] * 0.393701

        checkpoint.wind_mph = Decimal(str(round(wind_mph, 4)))
        checkpoint.rain_in_hr = Decimal(str(round(rain_inches, 4)))
        checkpoint.snow_in_hr = Decimal(str(round(snow_inches, 4)))

        checkpoint.risk_reason = (
            f"Weather retrieved for forecast time "
            f"{forecast_time.isoformat()}. "
            "Risk evaluation pending."
        )

        checkpoint.save(
            update_fields=[
                "wind_mph",
                "rain_in_hr",
                "snow_in_hr",
                "risk_reason",
            ]
        )

        updated_checkpoints.append(checkpoint)

    return updated_checkpoints


def fetch_weather_for_checkpoint(checkpoint):
    """
    Backward-compatible helper for retrieving one checkpoint.
    """

    return fetch_weather_for_checkpoints([checkpoint])[0]

