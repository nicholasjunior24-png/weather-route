
from rest_framework import serializers
from .models import Trip, Route, WeatherCheckpoint


class WeatherCheckpointSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeatherCheckpoint
        fields = "__all__"


class RouteSerializer(serializers.ModelSerializer):
    checkpoints = WeatherCheckpointSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Route
        fields = "__all__"


class TripSerializer(serializers.ModelSerializer):
    routes = RouteSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Trip
        fields = "__all__"
