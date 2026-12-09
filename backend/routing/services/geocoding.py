
import os
import requests

from django.core.exceptions import ImproperlyConfigured, ValidationError


TOMTOM_GEOCODING_URL = (
    "https://api.tomtom.com/search/2/geocode/"
)


def geocode_location(location):
    """
    Convert a place name or address into geographic coordinates.
    Returns latitude, longitude and the formatted address.
    """

    api_key = os.getenv("TOMTOM_API_KEY")

    if not api_key:
        raise ImproperlyConfigured(
            "TOMTOM_API_KEY is missing from environment variables."
        )

    if not location or not location.strip():
        raise ValidationError("Please provide a location.")

    url = f"{TOMTOM_GEOCODING_URL}{requests.utils.quote(location.strip())}.json"

    params = {
        "key": api_key,
        "limit": 1,
    }

    response = requests.get(
        url,
        params=params,
        timeout=30,
    )

    response.raise_for_status()

    data = response.json()
    results = data.get("results", [])

    if not results:
        raise ValidationError(
            f"Could not find the location: {location}"
        )

    result = results[0]
    position = result.get("position", {})

    latitude = position.get("lat")
    longitude = position.get("lon")

    if latitude is None or longitude is None:
        raise ValidationError(
            f"TomTom returned incomplete coordinates for {location}."
        )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "formatted_address": result.get("address", {}).get(
            "freeformAddress",
            location,
        ),
    }
