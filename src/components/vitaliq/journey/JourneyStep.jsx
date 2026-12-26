import { Link } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import GlassCard from "@/components/vitaliq/GlassCard";
import { cn } from "@/lib/utils";

const STATES = {
  done: {
    label: "Complete",
    chip: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500 text-white",
    card: "ring-emerald-100",
    icon: "bg-emerald-50 text-emerald-600",
  },
  next: {
    label: "Next step",
    chip: "bg-orange-50 text-orange-600",
    dot: "bg-orange-500 text-white",
    card: "ring-orange-200 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_30px_-22px_rgba(249,115,22,0.6)]",
    icon: "bg-orange-50 text-orange-500",
  },
  todo: {
    label: "Upcoming",
    chip: "bg-slate-100 text-slate-500",
    dot: "bg-slate-100 text-slate-400 ring-1 ring-slate-200",
    card: "",
    icon: "bg-slate-100 text-slate-400",
  },
};

export default function JourneyStep({ index, icon: Icon, title, detail, state, to, last }) {
  const s = STATES[state] ?? STATES.todo;

  const body = (
    <GlassCard className={cn("p-4", s.card)}>
      <div className="flex items-start gap-3">
        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-2xl", s.icon)}>
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-heading text-[13.5px] font-bold text-slate-900">{title}</p>
            <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]", s.chip)}>
              {s.label}
            </span>
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">{detail}</p>
        </div>
        {to && <ChevronRight className="mt-2.5 h-4 w-4 shrink-0 text-slate-300" />}
      </div>
    </GlassCard>
  );

  return (
    <li className="relative flex gap-3">
      {!last && <span className="absolute left-[15px] top-10 h-[calc(100%-1rem)] w-px bg-slate-200" />}
      <span className={cn("relative z-10 mt-3 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold", s.dot)}>
        {state === "done" ? <Check className="h-4 w-4" strokeWidth={3} /> : String(index).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-1">
        {to ? (
          <Link to={to} className="block transition active:scale-[0.99]">
            {body}
          </Link>
        ) : (
          body
        )}
      </div>
    </li>
  );
}