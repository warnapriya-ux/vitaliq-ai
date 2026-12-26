import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/console/Panel";
import Kpi from "@/components/console/Kpi";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import StatusPill, { statusTone } from "@/components/console/StatusPill";
import AiActivityChart from "@/components/console/ai/AiActivityChart";
import CoachQuestions from "@/components/console/ai/CoachQuestions";
import FormQuality from "@/components/console/ai/FormQuality";
import { Button } from "@/components/ui/button";
import { formatDate, shiftISO } from "@/lib/health";

export const Route = createFileRoute("/_authed/_console/command/ai")({
  head: () => ({ meta: [{ title: "VITALIQ Command — AI operations" }] }),
  component: AiOperations,
});

const DAYS = 14;

const dayOf = (value) => String(value || "").slice(0, 10);

function AiOperations() {
  const [plans, setPlans] = useState([]);
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);

  const load = useCallback(async () => {
    const [planPage, messagePage, sessionPage] = await Promise.all([
      base44.entities.Plan.list({ sort: "-created_date", limit: 150 }),
      base44.entities.CoachMessage.list({ sort: "-created_date", limit: 200 }),
      base44.entities.TrainerSession.list({ sort: "-created_date", limit: 100 }),
    ]);
    setPlans(planPage.items ?? []);
    setMessages(messagePage.items ?? []);
    setSessions(sessionPage.items ?? []);
  }, []);

  useEffect(() => {
    load().catch((error) => console.error(error));
  }, [load]);

  async function setPlanStatus(plan, status) {
    try {
      await base44.entities.Plan.update(plan.id, {
        status,
        reviewed_by: "VITALIQ Command",
        reviewed_at: formatDate(new Date()),
      });
      await load();
      toast.success(status === "approved" ? "Plan published to the client" : "Plan sent back for rework");
    } catch (error) {
      console.error(error);
      toast.error("Could not update this plan.");
    }
  }

  const queue = plans.filter((plan) => plan.status !== "approved");
  const questions = messages.filter((message) => message.role === "user");
  const weekAgo = shiftISO(-7);
  const coachThisWeek = questions.filter((message) => dayOf(message.created_date) >= weekAgo).length;

  const days = Array.from({ length: DAYS }, (_, index) => {
    const day = shiftISO(-(DAYS - 1 - index));
    return { day, label: day.slice(5), plans: 0, coach: 0, form: 0 };
  });
  const byDay = Object.fromEntries(days.map((entry) => [entry.day, entry]));
  plans.forEach((plan) => {
    const bucket = byDay[dayOf(plan.created_date)];
    if (bucket) bucket.plans += 1;
  });
  messages.forEach((message) => {
    if (message.role !== "assistant") return;
    const bucket = byDay[dayOf(message.created_date)];
    if (bucket) bucket.coach += 1;
  });
  sessions.forEach((session) => {
    const bucket = byDay[dayOf(session.created_date)];
    if (bucket) bucket.form += 1;
  });

  return (
    <div className="space-y-5">
      <div className="lg:hidden">
        <SubPageHeader subtitle="Super admin" title="AI operations" to="/command" />
      </div>
      <header>
        <p className="text-[12px] uppercase tracking-[0.24em] text-white/60">Super admin</p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold text-white">AI operations centre</h1>
        <p className="mt-1 text-xs text-white/40">
          Every AI plan, coach reply and form review across the platform, with the queue waiting for release.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="AI plans" value={plans.length} hint="generated for members" />
        <Kpi label="Awaiting release" value={queue.length} accent="text-amber-300" hint="drafts and reviews" />
        <Kpi label="Coach replies" value={coachThisWeek} accent="text-violet-300" hint="last 7 days" />
        <Kpi label="Form reviews" value={sessions.length} accent="text-emerald-300" hint="sets analysed" />
      </div>

      <AiActivityChart days={days} />

      <Panel title="Plan review queue" subtitle={`${queue.length} plans awaiting release`}>
        <div className="space-y-2">
          {queue.length === 0 && <p className="text-xs text-white/35">Everything is published. New AI drafts appear here.</p>}
          {queue.map((plan) => (
            <div key={plan.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5">
              <div className="min-w-[200px] flex-1">
                <p className="text-[12px] font-semibold text-white">{plan.title}</p>
                <p className="text-[10px] text-white/35">
                  {plan.client_name || plan.client_email || "unassigned"} · {plan.kind} · {formatDate(plan.created_date)}
                </p>
              </div>
              <StatusPill tone={statusTone(plan.status)}>{plan.status}</StatusPill>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPlanStatus(plan, "ai_draft")}
                  className="h-8 rounded-full border-white/15 bg-transparent px-3 text-[11px] font-semibold text-white/70 hover:bg-white/5 hover:text-white"
                >
                  Send back
                </Button>
                <Button
                  size="sm"
                  onClick={() => setPlanStatus(plan, "approved")}
                  className="h-8 rounded-full bg-cyan-400 px-3 text-[11px] font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  Publish
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <CoachQuestions messages={questions.slice(0, 6)} />
        <FormQuality sessions={sessions.slice(0, 6)} />
      </div>
    </div>
  );
}