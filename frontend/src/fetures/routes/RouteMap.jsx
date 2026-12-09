
import React, { useEffect } from "react";
import {
  MapPin,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import PanelHeading from "../../components/PanelHeading";
import RiskLegend from "../../components/RiskLegend";


function FitRoutes({ coordinates }) {
  const map = useMap();

  useEffect(() => {
    if (coordinates.length > 0) {
      map.fitBounds(coordinates, { padding: [35, 35] });
    }
  }, [map, coordinates]);

  return null;
}


function RouteMap({ trip }) {
  const riskColors = {
    LOW: "#16a34a",
    MODERATE: "#eab308",
    HIGH: "#f97316",
    SEVERE: "#dc2626",
    NO_TRAVEL: "#7f1d1d",
  };

  const routes = [...(trip?.routes || [])].sort(
    (a, b) => a.recommendation_rank - b.recommendation_rank
  );

  const allCoordinates = routes.flatMap((route) =>
    (route.geometry || []).map(([longitude, latitude]) => [
      Number(latitude),
      Number(longitude),
    ])
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <PanelHeading
        title="Route map"
        description="Explore alternative truck routes and weather checkpoints."
      >
        <span className="rounded-md bg-emerald-50 px-3 py-2 text-[10px] font-bold tracking-wide text-emerald-700">
          LIVE ROUTES
        </span>
      </PanelHeading>

      <div className="overflow-hidden rounded-lg border border-slate-200">
        {routes.length > 0 ? (
          <MapContainer
            center={[0.35, 32.58]}
            zoom={8}
            scrollWheelZoom={true}
            className="h-[480px] w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <FitRoutes coordinates={allCoordinates} />

            {routes.map((route) => {
              const positions = (route.geometry || []).map(
                ([longitude, latitude]) => [
                  Number(latitude),
                  Number(longitude),
                ]
              );

              const isRecommended = route.is_recommended;

              return (
                <React.Fragment key={route.id}>
                  <Polyline
                    positions={positions}
                    pathOptions={{
                      color: isRecommended ? "#2563eb" : "#94a3b8",
                      weight: isRecommended ? 6 : 3,
                      opacity: isRecommended ? 0.95 : 0.65,
                    }}
                  >
                    <Popup>
                      <div className="text-sm">
                        <strong>
                          Route #{route.recommendation_rank}
                        </strong>

                        {isRecommended && (
                          <p className="font-semibold text-blue-600">
                            Recommended route
                          </p>
                        )}

                        <p>
                          Distance:{" "}
                          {Number(route.distance_miles).toFixed(2)} miles
                        </p>

                        <p>
                          Duration:{" "}
                          {Math.round(route.duration_seconds / 60)} minutes
                        </p>
                      </div>
                    </Popup>
                  </Polyline>

                  {(route.checkpoints || []).map((checkpoint) => {
                    const color =
                      riskColors[checkpoint.risk_level] || "#64748b";

                    return (
                      <CircleMarker
                        key={checkpoint.id}
                        center={[
                          Number(checkpoint.latitude),
                          Number(checkpoint.longitude),
                        ]}
                        radius={isRecommended ? 7 : 5}
                        pathOptions={{
                          color,
                          fillColor: color,
                          fillOpacity: 0.9,
                          weight: 2,
                        }}
                      >
                        <Popup>
                          <div className="min-w-[190px] text-sm">
                            <strong>
                              Route #{route.recommendation_rank}
                            </strong>

                            <p className="mt-1 font-semibold">
                              Checkpoint {checkpoint.sequence}
                            </p>

                            <p>
                              Risk:{" "}
                              <span
                                style={{ color }}
                                className="font-bold"
                              >
                                {checkpoint.risk_level}
                              </span>
                            </p>

                            <hr className="my-2" />

                            <p>
                              Distance:{" "}
                              {checkpoint.distance_from_origin_miles} miles
                            </p>

                            <p>
                              Wind: {checkpoint.wind_mph} mph
                            </p>

                            <p>
                              Rain: {checkpoint.rain_in_hr} in/hr
                            </p>

                            <p>
                              Snow: {checkpoint.snow_in_hr} inches
                            </p>

                            <p className="mt-1">
                              Arrival:{" "}
                              {new Date(
                                checkpoint.estimated_arrival
                              ).toLocaleString()}
                            </p>

                            {checkpoint.risk_reason && (
                              <p className="mt-2 text-xs text-slate-500">
                                {checkpoint.risk_reason}
                              </p>
                            )}
                          </div>
                        </Popup>
                      </CircleMarker>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </MapContainer>
        ) : (
          <div className="flex h-[480px] flex-col items-center justify-center bg-slate-50 text-center">
            <MapPin size={36} className="mb-3 text-slate-400" />

            <strong className="text-sm text-slate-700">
              No routes to display
            </strong>

            <p className="mt-2 text-xs text-slate-500">
              Process a trip to display its route alternatives.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-blue-600" />
          Recommended route
        </span>

        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-slate-400" />
          Alternative routes
        </span>
      </div>

      <RiskLegend />
    </section>
  );
}

export default RouteMap;
