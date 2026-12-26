import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatDate } from "@/lib/health";

export default function SessionRow({ session }) {
  const [open, setOpen] = useState(false);
  const issues = Array.isArray(session.issues) ? session.issues : [];
  const cues = Array.isArray(session.cues) ? session.cues : [];
  const score = Math.round(Number(session.form_score) || 0);
  const volume = session.reps ? `${session.reps} reps` : `${session.hold_seconds ?? 0}s hold`;

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
      >
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[11px] font-bold ${
            score >= 80 ? "bg-emerald-50 text-emerald-700" : score >= 65 ? "bg-orange-50 text-orange-600" : "bg-slate-100 text-slate-500"
          }`}
        >
          {score || "—"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-semibold text-slate-900">{session.exercise}</span>
          <span className="block text-[11px] text-slate-500">
            {formatDate(session.created_date)} · {session.mode === "video" ? "Video review" : "Live"} · {volume}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-300 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-2 border-t border-slate-100 px-3.5 py-3">
          {session.summary && <p className="text-[11.5px] leading-relaxed text-slate-600">{session.summary}</p>}
          {issues.map((issue, index) => (
            <p key={index} className="rounded-xl bg-slate-50 px-3 py-2 text-[11.5px] leading-relaxed text-slate-600">
              <span className="font-semibold text-slate-900">{issue.area}: </span>
              {issue.issue}
              {issue.fix && <span className="mt-1 block text-emerald-700">Fix: {issue.fix}</span>}
            </p>
          ))}
          {cues.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {cues.map((cue, index) => (
                <span key={index} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] text-slate-600">
                  {cue}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}