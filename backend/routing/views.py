
from rest_framework import generics
from .models import Trip, Route
from .serializers import TripSerializer, RouteSerializer
import requests

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from routing.services.geocoding import geocode_location
from routing.services.trip_orchestrator import process_trip

from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(["GET"])
def health_check(request):
    return Response({
        "status": "success",
        "message": "Weather Routing API is running."
    })

class TripProcessView(APIView):
    """
    Create a trip, generate alternative routes,
    retrieve weather, evaluate risks and rank routes.
    """

    def post(self, request):
        # 1. Validate the submitted trip information.
        serializer = TripSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            # 2. Convert the place names into coordinates.
            origin_data = geocode_location(
                serializer.validated_data["origin"]
            )

            destination_data = geocode_location(
                serializer.validated_data["destination"]
            )

            # 3. Save the trip using TomTom's formatted addresses.
            trip = serializer.save(
                origin=origin_data["formatted_address"],
                destination=destination_data["formatted_address"],
            )

            # 4. Generate routes, retrieve weather and rank routes.
            trip, ranked_routes = process_trip(
                trip=trip,
                origin_latitude=origin_data["latitude"],
                origin_longitude=origin_data["longitude"],
                destination_latitude=destination_data["latitude"],
                destination_longitude=destination_data["longitude"],
                interval_miles=25,
            )

            # 5. Return the completed trip and its routes.
            response_serializer = TripSerializer(trip)

            return Response(
                response_serializer.data,
                status=status.HTTP_201_CREATED,
            )

        except DjangoValidationError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        except requests.exceptions.RequestException:
            return Response(
                {
                    "detail": (
                        "An external routing or weather service "
                        "request failed. Please try again."
                    )
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        except RuntimeError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_502_BAD_GATEWAY,
            )



class TripListCreateView(generics.ListCreateAPIView):
    queryset = Trip.objects.all().order_by("-created_at")
    serializer_class = TripSerializer


class TripDetailView(generics.RetrieveAPIView):
    queryset = Trip.objects.all()
    serializer_class = TripSerializer


class RouteDetailView(generics.RetrieveAPIView):
    queryset = Route.objects.all()
    serializer_class = RouteSerializer
