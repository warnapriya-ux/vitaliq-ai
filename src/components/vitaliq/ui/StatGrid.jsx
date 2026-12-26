import { cn } from "@/lib/utils";

/**
 * A row of small figures on one white card, matching the home screen's stat
 * tiles. `tone` colours the value only, so the card stays calm.
 */
export default function StatGrid({ stats, columns = 2 }) {
  const cols =
    columns === 4 ? "grid-cols-2 sm:grid-cols-4" : columns === 3 ? "grid-cols-3" : "grid-cols-2";

  return (
    <div className={cn("grid gap-2", cols)}>
      {stats.map(({ label, value, tone, hint }) => (
        <div key={label} className="rounded-2xl bg-white px-3 py-3 ring-1 ring-slate-900/5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
          <p className={cn("mt-1 font-heading text-[18px] font-bold leading-none tracking-tight text-slate-900", tone)}>
            {value}
          </p>
          {hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
        </div>
      ))}
    </div>
  );
}