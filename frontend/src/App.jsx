import TripPlanner from "./fetures/trips/TripPlanner";
import RouteMap from "./fetures/routes/RouteMap";
import Sidebar from "./components/Sidebar";
import RiskLegend from "./components/RiskLegend";
import RouteRecommendations from "./fetures/routes/RouteRecommendations";
import BackendConnectionTest from "./components/BackendConnectionTest";
import OverviewCard from "./components/OverviewCard";
import FormInput from "./components/FormInput";
import PanelHeading from "./components/PanelHeading";
import navigationItems from "./data/navigation";
import React, { useEffect, useState } from "react";
import api from "./api/client";
import {
  Activity,
  CalendarDays,
  CloudRain,
  Gauge,
  MapPin,
  Navigation,
  Route,
  ShieldCheck,
  Truck,
  Wind,
  Menu,
  X,
  Loader2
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

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTrip, setActiveTrip] = useState(null);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="min-h-screen lg:ml-64">
        <header className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-white px-5 py-6 sm:px-8 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <button
              className="mt-1 rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-[10px] font-bold tracking-[1.5px] text-slate-400">
                WORKSPACE / DASHBOARD
              </p>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Weather-Aware Truck Routing
              </h1>
              <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                Plan safer journeys with route alternatives and weather
                intelligence.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 lg:self-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Development environment
          </div>
        </header>

        <div className="space-y-6 p-5 sm:p-8">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <OverviewCard
              title="Route alternatives"
              value="--"
              description="Awaiting trip analysis"
              icon={Route}
              color="blue"
            />

            <OverviewCard
              title="Recommended route"
              value="--"
              description="Not evaluated yet"
              icon={ShieldCheck}
              color="green"
            />

            <OverviewCard
              title="Weather checkpoints"
              value="--"
              description="Awaiting weather data"
              icon={CloudRain}
              color="orange"
            />

            <OverviewCard
              title="Average risk"
              value="--"
              description="Awaiting risk evaluation"
              icon={Gauge}
              color="purple"
            />
            <BackendConnectionTest />
          </section>

          <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.7fr)]">
            <TripPlanner onTripProcessed={setActiveTrip} />
            <RouteMap trip={activeTrip} />
          </section>

          <RouteRecommendations tripResult={activeTrip} />

          <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-[11px] text-slate-400 sm:flex-row">
            <span>RouteWise · Weather-Aware Truck Routing</span>
            <span>Development version</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;

