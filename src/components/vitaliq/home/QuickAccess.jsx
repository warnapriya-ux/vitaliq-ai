import { Link } from "@tanstack/react-router";
import { Apple, BarChart3, Dumbbell, Sparkles } from "lucide-react";

const TILES = [
  { to: "/workout", label: "My Plan", icon: Dumbbell, tone: "bg-blue-50 text-blue-600" },
  { to: "/nutrition", label: "Nutrition", icon: Apple, tone: "bg-emerald-50 text-emerald-600" },
  { to: "/insights", label: "Progress", icon: BarChart3, tone: "bg-orange-50 text-orange-500" },
  { to: "/coach", label: "AI Coach", icon: Sparkles, tone: "bg-violet-50 text-violet-600" },
];

export default function QuickAccess() {
  return (
    <section>
      <h2 className="mb-3 font-heading text-[16px] font-bold text-slate-900">Quick Access</h2>
      <div className="grid grid-cols-4 gap-2">
        {TILES.map(({ to, label, icon: Icon, tone }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center gap-2 rounded-2xl bg-white px-1 py-3 shadow-sm ring-1 ring-slate-900/5 transition active:scale-[0.97]"
          >
            <span className={`grid h-9 w-9 place-items-center rounded-full ${tone}`}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="text-center text-[11px] font-semibold leading-tight text-slate-700">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}