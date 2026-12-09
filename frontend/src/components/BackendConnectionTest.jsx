import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

import api from "../api/client";

function BackendConnectionTest() {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTrip() {
      try {
        const response = await api.get("trips/3/");
        setTrip(response.data);
      } catch (err) {
        console.error("Backend connection error:", err);

        setError(
          err.response?.data?.detail ||
          err.message ||
          "Could not connect to Django."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTrip();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <Loader2 className="animate-spin text-blue-600" />
        <p className="mt-2 text-sm text-slate-500">
          Connecting to Django...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        <div className="flex items-center gap-2">
          <AlertCircle size={20} />
          <h3 className="font-semibold">
            Backend connection failed
          </h3>
        </div>

        <p className="mt-2 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
      <div className="flex items-center gap-2 text-emerald-700">
        <CheckCircle2 size={21} />

        <h3 className="font-semibold">
          Django backend connected
        </h3>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-slate-500">Origin</p>
          <p className="font-semibold">{trip.origin}</p>
        </div>

        <div>
          <p className="text-slate-500">Destination</p>
          <p className="font-semibold">{trip.destination}</p>
        </div>

        <div>
          <p className="text-slate-500">Load weight</p>
          <p className="font-semibold">
            {trip.load_weight} lb
          </p>
        </div>

        <div>
          <p className="text-slate-500">Available routes</p>
          <p className="font-semibold">
            {trip.routes?.length ?? 0}
          </p>
        </div>
      </div>
    </div>
  );
}

export default BackendConnectionTest;