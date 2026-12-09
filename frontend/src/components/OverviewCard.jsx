const colorClasses = {
  blue: {
    icon: "bg-blue-100 text-blue-600",
    accent: "border-l-blue-500",
  },
  green: {
    icon: "bg-emerald-100 text-emerald-600",
    accent: "border-l-emerald-500",
  },
  orange: {
    icon: "bg-orange-100 text-orange-600",
    accent: "border-l-orange-500",
  },
  purple: {
    icon: "bg-violet-100 text-violet-600",
    accent: "border-l-violet-500",
  },
};

function OverviewCard({
  title,
  value,
  description,
  icon: Icon,
  color = "blue",
}) {
  const styles = colorClasses[color] || colorClasses.blue;

  return (
    <div
      className={`rounded-2xl border border-slate-200 border-l-4 ${styles.accent} bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}
        >
          <Icon size={23} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {value}
          </h3>

          <p className="mt-1 text-[11px] text-slate-400">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default OverviewCard;