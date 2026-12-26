import { Link } from "@tanstack/react-router";

const TABS = [
  { to: "/gallery", label: "Explore" },
  { to: "/gallery/progress", label: "My Progress" },
];

export default function GalleryTabs() {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-full bg-white p-1 ring-1 ring-slate-200">
      {TABS.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          activeOptions={{ exact: true }}
          className="grid h-9 place-items-center rounded-full text-[12px] font-semibold transition"
          activeProps={{ className: "bg-emerald-500 text-white shadow-[0_10px_22px_-14px_rgba(16,185,129,0.9)]" }}
          inactiveProps={{ className: "text-slate-500" }}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}