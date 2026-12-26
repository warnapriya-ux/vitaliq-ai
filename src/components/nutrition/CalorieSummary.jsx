import GlassCard from "@/components/vitaliq/GlassCard";

export default function CalorieSummary({ target, eaten, remaining, mealsLogged, mealsTotal }) {
  const percent = target ? Math.min(100, Math.round((eaten / target) * 100)) : 0;

  return (
    <GlassCard>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">Calories today</p>
          <p className="mt-1 font-heading text-[24px] font-bold leading-none text-slate-900">
            {eaten.toLocaleString("en-US")}
            <span className="ml-1 text-[12px] font-medium text-slate-400">
              / {target ? target.toLocaleString("en-US") : "—"} kcal
            </span>
          </p>
        </div>
        <p className="shrink-0 text-right text-[11px] font-semibold text-emerald-600">
          {target ? `${remaining.toLocaleString("en-US")} left` : "No target set"}
        </p>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-2 text-[11px] text-slate-500">
        {mealsLogged} of {mealsTotal} meals logged today
      </p>
    </GlassCard>
  );
}