function PanelHeading({ title, description, children }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      {children}
    </div>
  );
}

export default PanelHeading;