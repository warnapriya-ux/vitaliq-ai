import { Flame } from "lucide-react";

const LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

export default function WeekBars({ days, total }) {
  const peak = Math.max(1, ...days.map(({ log }) => Number(log?.calories_burned) || 0));

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-[15px] font-bold text-slate-900">This week</h2>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-orange-500">
          <Flame className="h-3.5 w-3.5" /> {total.toLocaleString("en-US")} kcal
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        {days.map(({ day, log }) => {
          const burned = Number(log?.calories_burned) || 0;
          const height = Math.max(6, Math.round((burned / peak) * 72));
          const trained = Boolean(log?.workout_done);
          return (
            <div key={day} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-[72px] w-full items-end">
                <div
                  className={`w-full rounded-full ${trained ? "bg-emerald-500" : "bg-slate-200"}`}
                  style={{ height }}
                />
              </div>
              <span className="text-[10px] font-semibold text-slate-400">
                {LETTERS[new Date(`${day}T00:00:00`).getDay()]}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-2 text-[11px] text-slate-500">Green bars are days you completed a workout.</p>
    </section>
  );
}