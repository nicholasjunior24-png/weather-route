
import React, { useState } from "react";
import {
  CalendarDays,
  CloudRain,
  Gauge,
  MapPin,
  Navigation,
  Route,
  ShieldCheck,
  Truck,
  Loader2,
  Clock3,
  AlertTriangle,
} from "lucide-react";

import api from "../../api/client";
import FormInput from "../../components/FormInput";
import PanelHeading from "../../components/PanelHeading";

function TripPlanner({ onTripProcessed }) {
  const [form, setForm] = useState({
    origin: "Kampala",
    destination: "Jinja",
    departureTime: "",
    loadWeight: "32500",
  });

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [tripResult, setTripResult] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setNotice("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.departureTime) {
      setError("Please select a departure date and time.");
      return;
    }

    if (!form.origin.trim() || !form.destination.trim()) {
      setError("Please enter both origin and destination.");
      return;
    }

    if (!Number.isFinite(Number(form.loadWeight)) ||
        Number(form.loadWeight) <= 0) {
      setError("Load weight must be greater than zero.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");
    setTripResult(null);
    onTripProcessed(null);

    try {
      const payload = {
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        departure_time: new Date(
          form.departureTime
        ).toISOString(),
        load_weight: form.loadWeight,
      };

      const response = await api.post(
        "trips/process/",
        payload
      );

      setTripResult(response.data);
      onTripProcessed(response.data);

      setNotice("Your trip has been successfully processed.");
    } catch (err) {
      console.error("Trip processing failed:", err);

      setError(
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        err.message ||
        "Unable to process your trip."
      );
    } finally {
      setLoading(false);
    }
  }

  const rankedRoutes = tripResult?.routes
    ? [...tripResult.routes].sort(
        (a, b) =>
          a.recommendation_rank - b.recommendation_rank
      )
    : [];

  return (
    <section
      id="trip-planner"
      className="overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-indigo-100 shadow-xl shadow-blue-100/60"
    >
      {/* Colorful heading */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 p-6 text-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-blue-200">
              Route planning
            </p>

            <h2 className="mt-2 text-xl font-extrabold">
              Plan your journey
            </h2>

            <p className="mt-2 text-sm text-blue-100">
              Configure your truck journey and evaluate safer routes.
            </p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg">
            <Truck size={28} />
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-2">
          <div className="h-1.5 w-8 rounded-full bg-blue-600" />
          <div className="h-1.5 w-4 rounded-full bg-indigo-400" />
          <div className="h-1.5 w-2 rounded-full bg-violet-300" />
          <span className="ml-2 text-xs font-semibold text-slate-500">
            Journey details
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <FormInput
            label="Origin"
            name="origin"
            icon={MapPin}
            value={form.origin}
            onChange={handleChange}
            placeholder="Starting location"
          />

          <FormInput
            label="Destination"
            name="destination"
            icon={Navigation}
            value={form.destination}
            onChange={handleChange}
            placeholder="Destination"
          />

          <FormInput
            label="Departure date and time"
            name="departureTime"
            icon={CalendarDays}
            type="datetime-local"
            value={form.departureTime}
            onChange={handleChange}
          />

          <FormInput
            label="Truck load weight (lbs)"
            name="loadWeight"
            icon={Truck}
            type="number"
            min="1"
            step="0.01"
            value={form.loadWeight}
            onChange={handleChange}
            placeholder="Enter load weight"
          />

          {/* Trip preparation button */}
          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Processing your journey...
              </>
            ) : (
              <>
                <Route size={19} />
                Prepare trip
              </>
            )}
          </button>

          {loading && (
            <div className="rounded-xl border border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-100 p-4">
              <div className="flex items-center gap-3">
                <CloudRain className="text-cyan-600" size={22} />

                <div>
                  <p className="text-sm font-bold text-cyan-900">
                    Analysing your journey
                  </p>
                  <p className="mt-1 text-xs text-cyan-700">
                    Finding routes, retrieving weather forecasts
                    and evaluating route risks.
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex gap-3 rounded-xl border border-rose-200 bg-gradient-to-r from-rose-50 to-red-100 p-4 text-sm text-rose-800"
            >
              <AlertTriangle size={20} className="shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-100 p-4 text-sm font-semibold text-emerald-800"
            >
              {notice}
            </div>
          )}
        </form>

        {/* Route analysis results */}
        {tripResult && (
          <div className="mt-8 space-y-5">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-5 text-white shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                Analysis completed
              </p>

              <h3 className="mt-2 text-lg font-extrabold">
                Trip analysis results
              </h3>

              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <span className="rounded-lg bg-white/15 px-3 py-2">
                  Trip #{tripResult.id}
                </span>

                <span className="rounded-lg bg-white/15 px-3 py-2">
                  {rankedRoutes.length} routes generated
                </span>
              </div>
            </div>

            {rankedRoutes.map((route) => {
              const recommended = route.is_recommended;

              return (
                <div
                  key={route.id}
                  className={`overflow-hidden rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
                    recommended
                      ? "border-emerald-400 bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 text-white shadow-emerald-100"
                      : "border-indigo-100 bg-gradient-to-br from-white via-indigo-50 to-blue-100 text-slate-800"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p
                        className={`text-xs font-semibold uppercase tracking-wider ${
                          recommended
                            ? "text-emerald-100"
                            : "text-indigo-500"
                        }`}
                      >
                        Route option
                      </p>

                      <h4 className="mt-1 text-lg font-extrabold">
                        Route #{route.recommendation_rank}
                      </h4>
                    </div>

                    {recommended && (
                      <span className="rounded-full border border-white/30 bg-white/20 px-3 py-2 text-xs font-bold text-white">
                        <ShieldCheck
                          size={14}
                          className="mr-1 inline"
                        />
                        Recommended
                      </span>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className={`rounded-xl p-3 ${
                      recommended ? "bg-white/15" : "bg-blue-100/80"
                    }`}>
                      <Route
                        size={18}
                        className={recommended ? "text-emerald-100" : "text-blue-600"}
                      />
                      <p className={`mt-2 text-xs ${
                        recommended ? "text-emerald-100" : "text-slate-500"
                      }`}>
                        Distance
                      </p>
                      <p className="mt-1 text-sm font-extrabold">
                        {Number(route.distance_miles).toFixed(2)} miles
                      </p>
                    </div>

                    <div className={`rounded-xl p-3 ${
                      recommended ? "bg-white/15" : "bg-violet-100/80"
                    }`}>
                      <Clock3
                        size={18}
                        className={recommended ? "text-emerald-100" : "text-violet-600"}
                      />
                      <p className={`mt-2 text-xs ${
                        recommended ? "text-emerald-100" : "text-slate-500"
                      }`}>
                        Travel time
                      </p>
                      <p className="mt-1 text-sm font-extrabold">
                        {Math.round(route.duration_seconds / 60)} minutes
                      </p>
                    </div>

                    <div className={`rounded-xl p-3 ${
                      recommended ? "bg-white/15" : "bg-orange-100/80"
                    }`}>
                      <AlertTriangle
                        size={18}
                        className={recommended ? "text-amber-100" : "text-orange-600"}
                      />
                      <p className={`mt-2 text-xs ${
                        recommended ? "text-emerald-100" : "text-slate-500"
                      }`}>
                        Severe miles
                      </p>
                      <p className="mt-1 text-sm font-extrabold">
                        {route.severe_miles}
                      </p>
                    </div>

                    <div className={`rounded-xl p-3 ${
                      recommended ? "bg-white/15" : "bg-rose-100/80"
                    }`}>
                      <Gauge
                        size={18}
                        className={recommended ? "text-emerald-100" : "text-rose-600"}
                      />
                      <p className={`mt-2 text-xs ${
                        recommended ? "text-emerald-100" : "text-slate-500"
                      }`}>
                        High-risk miles
                      </p>
                      <p className="mt-1 text-sm font-extrabold">
                        {route.high_miles}
                      </p>
                    </div>

                    <div className={`rounded-xl p-3 ${
                      recommended ? "bg-white/15" : "bg-purple-100/80"
                    }`}>
                      <ShieldCheck
                        size={18}
                        className={recommended ? "text-emerald-100" : "text-purple-600"}
                      />
                      <p className={`mt-2 text-xs ${
                        recommended ? "text-emerald-100" : "text-slate-500"
                      }`}>
                        Average risk score
                      </p>
                      <p className="mt-1 text-sm font-extrabold">
                        {route.average_risk_score}
                      </p>
                    </div>

                    <div className={`rounded-xl p-3 ${
                      recommended ? "bg-white/15" : "bg-cyan-100/80"
                    }`}>
                      <CloudRain
                        size={18}
                        className={recommended ? "text-emerald-100" : "text-cyan-600"}
                      />
                      <p className={`mt-2 text-xs ${
                        recommended ? "text-emerald-100" : "text-slate-500"
                      }`}>
                        Checkpoints
                      </p>
                      <p className="mt-1 text-sm font-extrabold">
                        {route.checkpoints.length}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default TripPlanner;
