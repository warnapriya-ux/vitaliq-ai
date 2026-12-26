import { Bell } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { BRAND_LOGO } from "@/lib/brand";

export default function HomeTopBar({ name = "" }) {
  return (
    <header className="flex items-center gap-2.5">
      <Image src={BRAND_LOGO} alt="VITALIQ AI" className="h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-emerald-200" />
      <div className="min-w-0 flex-1">
        <p className="font-heading text-[15px] font-bold leading-tight tracking-tight text-slate-900">
          VITALIQ <span className="text-emerald-600">AI</span>
        </p>
        <p className="truncate text-[11px] text-slate-500">Your Personal Wellness Companion</p>
      </div>
      <button
        type="button"
        aria-label="Notifications"
        className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition active:scale-95"
      >
        <Bell className="h-4 w-4" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
      </button>
      <Link
        to="/profile"
        aria-label="Your profile"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 font-heading text-[13px] font-bold text-white ring-2 ring-white"
      >
        {name.charAt(0).toUpperCase() || "V"}
      </Link>
    </header>
  );
}