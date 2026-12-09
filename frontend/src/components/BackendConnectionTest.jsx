
import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

import api from "../api/client";

function BackendConnectionTest() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await api.get("health/");
        setHealth(response.data);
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

    checkBackend();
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

      <p className="mt-3 text-sm text-slate-600">
        {health.message}
      </p>

      <p className="mt-2 text-xs font-semibold uppercase text-emerald-700">
        Status: {health.status}
      </p>
    </div>
  );
}

export default BackendConnectionTest;
