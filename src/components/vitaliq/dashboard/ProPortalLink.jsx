import { Link } from "@tanstack/react-router";
import { ArrowRight, Stethoscope } from "lucide-react";

// Always rendered on the home screen, so instructors and dietitians can reach
// their portal whether or not they have finished onboarding.
export default function ProPortalLink() {
  return (
    <Link
      to="/pro"
      className="flex items-center gap-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-900/5 transition active:scale-[0.99]"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
        <Stethoscope className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-[12.5px] font-bold text-slate-900">Professional portal</span>
        <span className="block text-[11px] leading-tight text-slate-500">Instructor &amp; dietitian dashboard</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-emerald-600" />
    </Link>
  );
}