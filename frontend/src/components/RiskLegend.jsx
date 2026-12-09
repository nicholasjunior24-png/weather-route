const risks = [
  {
    label: "Low",
    color: "bg-emerald-500",
    text: "text-emerald-700",
  },
  {
    label: "Moderate",
    color: "bg-yellow-500",
    text: "text-yellow-700",
  },
  {
    label: "High",
    color: "bg-orange-500",
    text: "text-orange-700",
  },
  {
    label: "Severe",
    color: "bg-red-600",
    text: "text-red-700",
  },
  {
    label: "No Travel",
    color: "bg-slate-950",
    text: "text-slate-800",
  },
];

function RiskLegend() {
  return (
    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
      {risks.map((risk) => (
        <div
          key={risk.label}
          className={`flex items-center gap-2 text-xs font-medium ${risk.text}`}
        >
          <span
            className={`h-3 w-3 rounded-full ${risk.color}`}
          />

          {risk.label}
        </div>
      ))}
    </div>
  );
}

export default RiskLegend;