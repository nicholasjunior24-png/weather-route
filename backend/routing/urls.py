from django.urls import path
from .views import (
    TripListCreateView,
    TripDetailView,
    RouteDetailView,
    TripProcessView,
    health_check,
)

urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("trips/", TripListCreateView.as_view(), name="trip-list-create"),
    path("trips/<int:pk>/", TripDetailView.as_view(), name="trip-detail"),
    path("routes/<int:pk>/", RouteDetailView.as_view(), name="route-detail"),
    path("trips/process/", TripProcessView.as_view(), name="trip-process"),
]


