export default function StatTiles({ stats }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {stats.map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className="rounded-2xl bg-white p-2.5 text-center shadow-sm ring-1 ring-slate-900/5">
          <span className={`mx-auto grid h-7 w-7 place-items-center rounded-full ${tone}`}>
            <Icon className="h-3.5 w-3.5" />
          </span>
          <p className="mt-1.5 truncate font-heading text-[13px] font-bold text-slate-900">{value}</p>
          <p className="truncate text-[10px] text-slate-500">{label}</p>
        </div>
      ))}
    </div>
  );
}