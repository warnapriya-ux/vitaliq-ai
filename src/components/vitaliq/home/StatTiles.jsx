export default function StatTiles({ stats }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {stats.map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className="rounded-2xl bg-white px-2 py-3 text-center shadow-sm ring-1 ring-slate-900/5">
          <Icon className={`mx-auto h-5 w-5 ${tone}`} />
          <p className="mt-1.5 truncate font-heading text-[14px] font-bold leading-tight text-slate-900">{value}</p>
          <p className="mt-0.5 truncate text-[11px] leading-tight text-slate-500">{label}</p>
        </div>
      ))}
    </div>
  );
}