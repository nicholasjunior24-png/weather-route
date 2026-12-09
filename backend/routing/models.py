from django.db import models


class Trip(models.Model):
    origin = models.CharField(max_length=255)
    destination = models.CharField(max_length=255)

    departure_time = models.DateTimeField()

    load_weight = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.origin} to {self.destination}"


class Route(models.Model):
    trip = models.ForeignKey(
        Trip,
        on_delete=models.CASCADE,
        related_name="routes"
    )

    provider_route_id = models.CharField(
        max_length=100,
        blank=True
    )

    distance_miles = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    duration_seconds = models.PositiveIntegerField()

    geometry = models.JSONField()

    severe_miles = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    high_miles = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    average_risk_score = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0
    )

    recommendation_rank = models.PositiveSmallIntegerField(
        null=True,
        blank=True
    )

    is_recommended = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Route {self.id} - {self.trip}"
    


class WeatherCheckpoint(models.Model):

    RISK_LEVELS = [
        ("LOW", "Low"),
        ("MODERATE", "Moderate"),
        ("HIGH", "High"),
        ("SEVERE", "Severe"),
        ("NO_TRAVEL", "No Travel"),
    ]

    route = models.ForeignKey(
        Route,
        on_delete=models.CASCADE,
        related_name="checkpoints"
    )

    sequence = models.PositiveIntegerField()

    distance_from_origin_miles = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6
    )

    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6
    )

    estimated_arrival = models.DateTimeField()

    wind_mph = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        default=0
    )

    rain_in_hr = models.DecimalField(
        max_digits=7,
        decimal_places=3,
        default=0
    )

    snow_in_hr = models.DecimalField(
        max_digits=7,
        decimal_places=3,
        default=0
    )

    risk_level = models.CharField(
        max_length=15,
        choices=RISK_LEVELS,
        default="LOW"
    )

    risk_reason = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sequence"]
        constraints = [
            models.UniqueConstraint(
                fields=["route", "sequence"],
                name="unique_checkpoint_sequence_per_route"
            )
        ]

    def __str__(self):
        return (
            f"Checkpoint {self.sequence} "
            f"for Route {self.route_id}"
        )
