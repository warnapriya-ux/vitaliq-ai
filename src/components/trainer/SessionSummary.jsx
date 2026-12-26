import { Link } from "@tanstack/react-router";
import { Check, Loader2, RotateCcw } from "lucide-react";
import GlassCard from "@/components/vitaliq/GlassCard";

const SAVE_STATE = {
  saving: (
    <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
      <Loader2 className="h-3 w-3 animate-spin" /> Saving session
    </span>
  ),
  saved: (
    <span className="flex items-center gap-1.5 text-[11px] text-emerald-600">
      <Check className="h-3 w-3" /> Saved to your progress
    </span>
  ),
  error: <span className="text-[11px] text-rose-600">Session could not be saved</span>,
};

export default function SessionSummary({ snapshot, exercise, saved, onRestart }) {
  const isStatic = Boolean(exercise?.static);

  return (
    <GlassCard className="bg-emerald-50 ring-emerald-100">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-emerald-700">Set complete</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-heading text-[26px] font-bold leading-none text-slate-900">
            {isStatic ? `${snapshot.hold}s` : `${snapshot.reps} reps`}
          </p>
          <p className="mt-1 text-[11.5px] text-slate-600">
            {exercise?.name} · {snapshot.seconds}s · form score {snapshot.score}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-heading text-[22px] font-bold leading-none text-slate-900">{snapshot.score}</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">form</p>
        </div>
      </div>

      {snapshot.warnings?.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {snapshot.warnings.map((warning) => (
            <li key={warning.code} className="rounded-xl bg-white px-3 py-2 text-[11.5px] text-slate-600">
              {warning.text}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-h-[14px]">{SAVE_STATE[saved] ?? null}</div>
        <div className="flex items-center gap-2">
          <Link
            to="/trainer/history"
            className="rounded-full bg-white px-3.5 py-1.5 text-[11.5px] font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-900"
          >
            History
          </Link>
          <button
            type="button"
            onClick={onRestart}
            className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
          >
            <RotateCcw className="h-3 w-3" /> Again
          </button>
        </div>
      </div>
    </GlassCard>
  );
}