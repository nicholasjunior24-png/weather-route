import {
  Truck,
  X,
} from "lucide-react";

import navigationItems from "../data/navigation";

function Sidebar({ mobileOpen, setMobileOpen }) {
  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#101B35] text-white shadow-xl transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-900/40">
            <Truck size={25} />
          </div>

          <div>
            <h2 className="text-lg font-bold tracking-tight">
              RouteWise
            </h2>

            <p className="text-[9px] font-semibold tracking-[2px] text-slate-400">
              WEATHER-AWARE ROUTING
            </p>
          </div>

          <button
            className="ml-auto text-slate-400 hover:text-white lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-500">
            WORKSPACE
          </p>

          <nav className="space-y-2">
            {navigationItems.map((item, index) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
                    index === 0
                      ? "bg-blue-600 font-semibold text-white shadow-lg shadow-blue-950/30"
                      : "text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />

            <span className="text-xs text-slate-400">
              Routing workspace active
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;