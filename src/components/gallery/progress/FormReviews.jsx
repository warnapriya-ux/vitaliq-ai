import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/health";

export default function FormReviews({ sessions }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-heading text-[16px] font-bold text-slate-900">Form reviews</h2>
        <Link to="/trainer/history" className="flex items-center gap-1 text-[12px] font-semibold text-emerald-600">
          History <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
          <p className="text-[12px] leading-relaxed text-slate-500">
            No form reviews yet. Record a set and your AI coach will score your technique.
          </p>
          <Link
            to="/trainer/video"
            className="mt-3 inline-flex h-9 items-center rounded-full bg-emerald-500 px-4 text-[12px] font-semibold text-white"
          >
            Analyse a set
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session) => (
            <Link
              key={session.id}
              to="/trainer/history"
              className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-900/5 transition active:scale-[0.99]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-50 font-heading text-[12px] font-bold text-emerald-600">
                {Math.round(Number(session.form_score) || 0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-semibold capitalize text-slate-900">
                  {session.detected_exercise || session.exercise}
                </span>
                <span className="block text-[11px] text-slate-500">
                  {session.reps ? `${session.reps} reps · ` : ""}
                  {formatDate(session.created_date)}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}