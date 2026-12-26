import { Link } from "@tanstack/react-router";
import { Apple, BarChart3, Dumbbell, Sparkles } from "lucide-react";

const TILES = [
  { to: "/workout", label: "My Plan", icon: Dumbbell, tone: "text-blue-500" },
  { to: "/nutrition", label: "Nutrition", icon: Apple, tone: "text-emerald-500" },
  { to: "/insights", label: "Progress", icon: BarChart3, tone: "text-orange-500" },
  { to: "/coach", label: "AI Coach", icon: Sparkles, tone: "text-violet-500" },
];

export default function QuickAccess() {
  return (
    <section>
      <h2 className="mb-3 font-heading text-[17px] font-bold text-slate-900">Quick Access</h2>
      <div className="grid grid-cols-4 gap-2">
        {TILES.map(({ to, label, icon: Icon, tone }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-white px-1 py-3 shadow-sm ring-1 ring-slate-900/5 transition active:scale-[0.97]"
          >
            <Icon className={`h-6 w-6 ${tone}`} />
            <span className="text-center text-[12px] font-medium leading-tight text-slate-700">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}