

import React from "react";
import {
  Route,
  Clock3,
  AlertTriangle,
  Gauge,
  ShieldCheck,
  CloudRain,
} from "lucide-react";
import PanelHeading from "../../components/PanelHeading";

function RouteRecommendations({ tripResult }) {
  const routes = [...(tripResult?.routes || [])].sort(
    (a, b) => a.recommendation_rank - b.recommendation_rank
  );

  const hasRoutes = routes.length > 0;

  return (
    <section
      className="rounded-xl border border-amber-200 bg-gradient-to-br from-white via-amber-50 to-orange-100 p-6 shadow-sm"
      id="route-options"
    >
      <PanelHeading
        title="Route recommendations"
        description="Compare distance, travel time and weather risk."
      >
        <span className="rounded-md bg-amber-100 px-3 py-2 text-[10px] font-bold tracking-wide text-amber-700">
          {hasRoutes ? "ANALYSIS COMPLETE" : "AWAITING ANALYSIS"}
        </span>
      </PanelHeading>

      {!hasRoutes ? (
        <div className="flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-amber-300 bg-white/70 px-6 py-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-orange-200">
            <Route size={28} />
          </div>

          <h3 className="text-sm font-bold text-slate-800">
            No route analysis yet
          </h3>

          <p className="mt-2 max-w-lg text-xs leading-6 text-slate-500">
            Enter your trip details above. Once your trip is processed,
            route alternatives, estimated arrival times and weather
            risk assessments will be available for comparison.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {routes.map((route) => {
            const recommended = route.is_recommended;

            return (
              <article
                key={route.id}
                className={`rounded-xl border p-5 shadow-sm ${
                  recommended
                    ? "border-emerald-400 bg-gradient-to-br from-emerald-500 to-cyan-700 text-white"
                    : "border-amber-200 bg-white text-slate-800"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
                      Route option
                    </p>
                    <h3 className="mt-1 text-lg font-bold">
                      Route #{route.recommendation_rank}
                    </h3>
                  </div>

                  {recommended && (
                    <span className="rounded-full bg-white/20 px-3 py-2 text-xs font-bold">
                      <ShieldCheck size={14} className="mr-1 inline" />
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-black/5 p-3">
                    <Route size={18} />
                    <p className="mt-2 text-xs opacity-70">Distance</p>
                    <p className="mt-1 text-sm font-bold">
                      {Number(route.distance_miles).toFixed(2)} miles
                    </p>
                  </div>

                  <div className="rounded-lg bg-black/5 p-3">
                    <Clock3 size={18} />
                    <p className="mt-2 text-xs opacity-70">Travel time</p>
                    <p className="mt-1 text-sm font-bold">
                      {Math.round(route.duration_seconds / 60)} minutes
                    </p>
                  </div>

                  <div className="rounded-lg bg-black/5 p-3">
                    <AlertTriangle size={18} />
                    <p className="mt-2 text-xs opacity-70">Severe miles</p>
                    <p className="mt-1 text-sm font-bold">
                      {route.severe_miles}
                    </p>
                  </div>

                  <div className="rounded-lg bg-black/5 p-3">
                    <Gauge size={18} />
                    <p className="mt-2 text-xs opacity-70">High-risk miles</p>
                    <p className="mt-1 text-sm font-bold">
                      {route.high_miles}
                    </p>
                  </div>

                  <div className="rounded-lg bg-black/5 p-3">
                    <ShieldCheck size={18} />
                    <p className="mt-2 text-xs opacity-70">
                      Average risk score
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {route.average_risk_score}
                    </p>
                  </div>

                  <div className="rounded-lg bg-black/5 p-3">
                    <CloudRain size={18} />
                    <p className="mt-2 text-xs opacity-70">Checkpoints</p>
                    <p className="mt-1 text-sm font-bold">
                      {route.checkpoints?.length ?? 0}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default RouteRecommendations;

