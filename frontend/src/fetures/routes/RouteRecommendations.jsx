
import React from "react";
import { Route } from "lucide-react";
import PanelHeading from "../../components/PanelHeading";

function RouteRecommendations() {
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
          AWAITING ANALYSIS
        </span>
      </PanelHeading>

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
    </section>
  );
}

export default RouteRecommendations;
