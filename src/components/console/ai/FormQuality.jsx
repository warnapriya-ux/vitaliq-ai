import Panel from "@/components/console/Panel";
import StatusPill from "@/components/console/StatusPill";
import { formatDate } from "@/lib/health";

function toneFor(score) {
  if (score >= 80) return "green";
  if (score >= 60) return "yellow";
  return "red";
}

export default function FormQuality({ sessions }) {
  const scored = sessions.filter((session) => Number.isFinite(Number(session.form_score)));
  const average = scored.length
    ? Math.round(scored.reduce((total, session) => total + Number(session.form_score), 0) / scored.length)
    : null;

  return (
    <Panel
      title="Form analysis"
      subtitle={average === null ? "No reviewed sets yet" : `${average}/100 average technique score`}
    >
      <div className="space-y-1.5">
        {sessions.length === 0 && <p className="text-xs text-white/35">Members have not recorded a set yet.</p>}
        {sessions.map((session) => (
          <div key={session.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-[12px] capitalize text-white/75">
                {session.detected_exercise || session.exercise}
              </p>
              <p className="text-[10px] text-white/30">
                {session.reps ? `${session.reps} reps · ` : ""}
                {formatDate(session.created_date)}
              </p>
            </div>
            <StatusPill tone={toneFor(Number(session.form_score) || 0)}>
              {Math.round(Number(session.form_score) || 0)}
            </StatusPill>
          </div>
        ))}
      </div>
    </Panel>
  );
}