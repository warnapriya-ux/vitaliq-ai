export default function TrainerHud({ live, exercise }) {
  const isStatic = Boolean(exercise?.static);
  const phaseLabel = isStatic
    ? live.hold > 0
      ? "Holding"
      : "Find your line"
    : live.phase === "down"
      ? "Bottom"
      : live.phase === "up"
        ? "Top"
        : "Get set";

  const stats = [
    { label: isStatic ? "Hold" : "Reps", value: isStatic ? `${live.hold ?? 0}s` : live.reps ?? 0, tone: "text-emerald-600" },
    {
      label: "Form",
      value: `${live.score ?? 100}`,
      tone: live.score >= 80 ? "text-emerald-600" : live.score >= 65 ? "text-orange-500" : "text-rose-600",
    },
    { label: isStatic ? "Line" : "Angle", value: live.angle == null ? "—" : `${live.angle}°`, tone: "text-slate-900" },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white px-3 py-3 text-center ring-1 ring-slate-900/5 shadow-sm">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">{stat.label}</p>
            <p className={`mt-1 font-heading text-[22px] font-bold leading-none ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-900/5">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
        <p className="text-[12.5px] text-slate-700">
          {phaseLabel}
          <span className="text-slate-500"> · {exercise?.name}</span>
        </p>
      </div>

      {live.warnings?.length > 0 && (
        <ul className="space-y-1.5">
          {live.warnings.slice(0, 2).map((warning) => (
            <li
              key={warning.code}
              className={`rounded-2xl px-3 py-2 text-[12px] leading-relaxed ring-1 ${
                warning.severity === "high"
                  ? "bg-rose-50 text-rose-700 ring-rose-100"
                  : "bg-orange-50 text-orange-700 ring-orange-100"
              }`}
            >
              {warning.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}