const TILES = [
  { key: "workouts", label: "Workouts", hint: "this week", tone: "text-emerald-600" },
  { key: "streak", label: "Streak", hint: "days", tone: "text-orange-500" },
  { key: "form", label: "Form", hint: "out of 100", tone: "text-violet-600" },
];

export default function ProgressStats({ workouts, streak, formScore }) {
  const values = { workouts, streak, form: formScore ?? "—" };

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {TILES.map((tile) => (
        <div key={tile.key} className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-900/5">
          <p className={`font-heading text-[20px] font-bold leading-none ${tile.tone}`}>{values[tile.key]}</p>
          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">{tile.label}</p>
          <p className="text-[10px] text-slate-400">{tile.hint}</p>
        </div>
      ))}
    </div>
  );
}