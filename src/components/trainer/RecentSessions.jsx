import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/health";

export default function RecentSessions() {
  const [sessions, setSessions] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.entities.TrainerSession.list("-created_date", 3)
      .then((records) => alive && setSessions(records ?? []))
      .catch((error) => {
        console.error(error);
        if (alive) setSessions([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (sessions !== null && sessions.length === 0) {
    return (
      <p className="rounded-2xl bg-white px-4 py-3 text-[12px] text-slate-500 ring-1 ring-slate-900/5">
        No sessions yet. Your first form check will show up here.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {(sessions ?? []).map((session) => (
        <div key={session.id} className="flex items-center gap-3 rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-slate-900/5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-[11px] font-bold text-emerald-700">
            {Math.round(Number(session.form_score) || 0)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold text-slate-900">{session.exercise}</p>
            <p className="text-[11px] text-slate-500">
              {formatDate(session.created_date)} · {session.reps ? `${session.reps} reps` : `${session.hold_seconds ?? 0}s hold`}
            </p>
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
        </div>
      ))}
      <Link to="/trainer/history" className="inline-block px-1 text-[12px] font-semibold text-emerald-600">
        See all sessions
      </Link>
    </div>
  );
}