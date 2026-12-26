import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import StatGrid from "@/components/vitaliq/ui/StatGrid";
import SessionRow from "@/components/trainer/SessionRow";

export const Route = createFileRoute("/_authed/_app/trainer/history")({
  head: () => ({ meta: [{ title: "Training history — VITALIQ AI" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const [sessions, setSessions] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.entities.TrainerSession.list("-created_date", 60)
      .then((records) => alive && setSessions(records ?? []))
      .catch((error) => {
        console.error(error);
        if (alive) setSessions([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const scored = (sessions ?? []).filter((session) => session.form_score > 0);
  const average = scored.length ? Math.round(scored.reduce((sum, session) => sum + session.form_score, 0) / scored.length) : 0;
  const totalReps = (sessions ?? []).reduce((sum, session) => sum + (session.reps ?? 0), 0);

  return (
    <div className="space-y-4">
      <SubPageHeader subtitle="AI personal trainer" title="Training history" />

      <StatGrid
        columns={3}
        stats={[
          { label: "Sessions", value: sessions?.length ?? "—" },
          { label: "Avg form", value: average || "—" },
          { label: "Reps", value: totalReps },
        ]}
      />

      {sessions === null ? (
        <div className="flex items-center justify-center gap-2 py-10 text-[12px] text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading sessions
        </div>
      ) : sessions.length === 0 ? (
        <p className="rounded-2xl bg-white px-4 py-4 text-[12px] leading-relaxed text-slate-500 ring-1 ring-slate-900/5">
          Nothing here yet. Run a live form check or analyse a video and every set will be listed here.
        </p>
      ) : (
        <div className="space-y-2">
          {sessions.map((session) => (
            <SessionRow key={session.id} session={session} />
          ))}
        </div>
      )}
    </div>
  );
}