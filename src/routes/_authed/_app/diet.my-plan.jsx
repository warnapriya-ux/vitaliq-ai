import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { UtensilsCrossed } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/health";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import GlassCard from "@/components/vitaliq/GlassCard";
import EmptyState from "@/components/vitaliq/ui/EmptyState";
import LoadingBlock from "@/components/vitaliq/ui/LoadingBlock";

function MyDietPlan({ user }) {
  const [plan, setPlan] = useState(null);
  const [link, setLink] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [dayIndex, setDayIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [planPage, linkPage, feedbackPage] = await Promise.all([
      base44.entities.DietPlan.filter({ client_user_id: user.id }, { sort: "-created_date", limit: 10 }),
      base44.entities.DietitianClient.filter({ client_user_id: user.id }, { limit: 20 }),
      base44.entities.DietitianFeedback.filter({ client_user_id: user.id }, { sort: "-created_date", limit: 10 }),
    ]);
    const items = planPage.items ?? [];
    setPlan(items.find((p) => p.status === "approved") ?? items[0] ?? null);
    setLink((linkPage.items ?? []).find((l) => l.status === "active") ?? null);
    setFeedback(feedbackPage.items ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load().catch((error) => console.error(error));
  }, [load]);

  if (loading) return <LoadingBlock className="h-48" />;

  const days = plan?.days ?? [];
  const day = days[dayIndex] ?? days[0];

  return (
    <div className="space-y-4">
      <SubPageHeader title="My diet plan" subtitle={link ? link.dietitian_name : "AI nutrition"} />

      {!plan ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No diet plan yet"
          description="Connect a dietitian or use the AI diet planner to create your first plan."
          action={
            <Link
              to="/diet/find"
              className="inline-flex h-10 items-center rounded-full bg-emerald-500 px-4 text-[12.5px] font-semibold text-white"
            >
              Find a dietitian
            </Link>
          }
        />
      ) : (
        <>
          <GlassCard>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-emerald-600">
              {plan.status === "approved" ? "Approved by your dietitian" : "Awaiting approval"}
            </p>
            <h2 className="mt-1 font-heading text-[18px] font-bold text-slate-900">{plan.title}</h2>
            {plan.summary && <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500">{plan.summary}</p>}
            {plan.target_calories ? (
              <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                Daily target · {plan.target_calories} kcal
              </span>
            ) : null}
          </GlassCard>

          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 no-scrollbar">
            {days.map((item, index) => (
              <button
                key={item.day || index}
                onClick={() => setDayIndex(index)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
                  index === dayIndex
                    ? "bg-emerald-500 text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200"
                }`}
              >
                {item.day}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {(day?.meals ?? []).map((meal, index) => (
              <div
                key={`${meal.time}-${index}`}
                className="rounded-3xl bg-white p-4 ring-1 ring-slate-900/5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">{meal.time}</p>
                    <p className="font-heading text-[14px] font-bold text-slate-900">{meal.meal}</p>
                  </div>
                  {meal.calories ? (
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                      {meal.calories} kcal
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">{meal.detail}</p>
                {meal.portion && <p className="mt-1 text-[11px] text-slate-500">Portion · {meal.portion}</p>}
                {(meal.protein || meal.carbs || meal.fat) ? (
                  <p className="mt-1 text-[11px] text-slate-400">
                    P {meal.protein ?? 0}g · C {meal.carbs ?? 0}g · F {meal.fat ?? 0}g
                  </p>
                ) : null}
                {meal.prep && <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">How: {meal.prep}</p>}
                {meal.alternatives && (
                  <p className="mt-1.5 rounded-xl bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-500">
                    Swap: {meal.alternatives}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {feedback.length > 0 && (
        <div className="space-y-2">
          <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">From your dietitian</p>
          {feedback.map((item) => (
            <div key={item.id} className="rounded-2xl bg-white p-3.5 ring-1 ring-slate-900/5">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                {item.kind.replace("_", " ")} · {formatDate(item.created_date)}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{item.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const Route = createFileRoute("/_authed/_app/diet/my-plan")({
  head: () => ({ meta: [{ title: "My diet plan — VITALIQ AI" }] }),
  component: PlanPage,
});

function PlanPage() {
  const { user, isLoadingAuth } = useAuth();
  if (isLoadingAuth || !user) return <LoadingBlock />;
  return <MyDietPlan user={user} />;
}