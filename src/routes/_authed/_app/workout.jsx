import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, Check, ChevronRight, Dumbbell, Flame, Library, Loader2, Play, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageTitle from "@/components/vitaliq/PageTitle";
import GlassCard from "@/components/vitaliq/GlassCard";
import WorkoutVideo from "@/components/vitaliq/WorkoutVideo";
import PullToRefresh from "@/components/vitaliq/PullToRefresh";
import { useVitaliq } from "@/hooks/useVitaliq";
import { generateHealthPlan } from "@/lib/server-fns";
import { planItems, profileSummary, todayISO } from "@/lib/health";
import { DEMO_VIDEOS, EXERCISES } from "@/lib/exerciseCatalog";

export const Route = createFileRoute("/_authed/_app/workout")({
  head: () => ({ meta: [{ title: "VITALIQ Coach — Today's workout" }] }),
  component: WorkoutPage,
});

function WorkoutPage() {
  const { profile, workout, today, measurements, user, reload } = useVitaliq();
  const generate = useServerFn(generateHealthPlan);
  const [log, setLog] = useState(today);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [media, setMedia] = useState({});
  const [openVideo, setOpenVideo] = useState(null);

  const items = planItems(workout);
  const doneNow = done ?? (log?.workout_done ? items.map((_, i) => i) : []);
  // Rough burn estimate from the session length: about 60 kcal per planned move.
  const estimate = Math.max(120, items.length * 60);

  useEffect(() => setLog(today), [today]);

  // Demo clips already rendered for the gallery, so a move plays straight away.
  useEffect(() => {
    let alive = true;
    base44.entities.ExerciseMedia.filter({ status: "generated" })
      .then((res) => {
        const rows = Array.isArray(res) ? res : res?.items ?? [];
        if (!alive) return;
        const map = {};
        rows.forEach((row) => {
          if (row.video_url) map[row.exercise_id] = row.video_url;
        });
        setMedia(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const videoFor = (exerciseId) => media[exerciseId] || DEMO_VIDEOS[exerciseId];

  async function saveWorkout() {
    if (!profile) return;
    try {
      if (log) {
        setLog(await base44.entities.DailyLog.update(log.id, { workout_done: true, calories_burned: estimate }));
      } else {
        setLog(
          await base44.entities.DailyLog.create({
            profile_id: profile.id,
            log_date: todayISO(),
            workout_done: true,
            calories_burned: estimate,
          }),
        );
      }
      await reload();
      toast.success("Workout complete. Nice work!");
    } catch (error) {
      console.error(error);
      toast.error("Could not save your workout.");
    }
  }

  async function toggle(index) {
    const next = doneNow.includes(index) ? doneNow.filter((i) => i !== index) : [...doneNow, index];
    setDone(next);
    if (next.length === items.length && items.length > 0) await saveWorkout();
  }

  async function finish() {
    setDone(items.map((_, index) => index));
    await saveWorkout();
  }

  async function regenerate() {
    if (!profile) return;
    setBusy(true);
    try {
      const plan = await generate({
        data: {
          kind: "workout",
          profileSummary: profileSummary(profile, measurements[measurements.length - 1]),
          experience: profile.experience,
          conditions: profile.conditions,
        },
      });
      await base44.entities.Plan.create({
        kind: "workout",
        title: plan.title,
        summary: plan.summary,
        items: plan.items,
        status: "ai_draft",
        client_id: user.id,
        client_name: user.full_name,
        client_email: user.email,
        program: profile.program,
      });
      await reload();
      toast.success("New AI workout created");
    } catch (error) {
      console.error(error);
      toast.error("Could not create a new workout right now.");
    } finally {
      setBusy(false);
    }
  }

  const progress = items.length ? Math.round((doneNow.length / items.length) * 100) : 0;

  return (
    <PullToRefresh onRefresh={reload} light>
      <div className="space-y-4">
        <PageTitle
          eyebrow="Vitaliq Coach"
          title="Today's workout"
          action={
            <button
              type="button"
              onClick={regenerate}
              disabled={busy}
              aria-label="Generate a new workout"
              className="grid h-11 w-11 place-items-center rounded-full bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:opacity-40"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </button>
          }
        />

        <GlassCard className="bg-emerald-50 ring-emerald-100">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-emerald-700">AI workout</p>
              <p className="mt-1 font-heading text-[16px] font-bold text-slate-900">{workout?.title || "No workout yet"}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-heading text-[22px] font-bold leading-none text-slate-900">{progress}%</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">complete</p>
            </div>
          </div>
          {workout?.summary && <p className="mt-3 text-xs leading-relaxed text-slate-600">{workout.summary}</p>}
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-emerald-100">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </GlassCard>

        <Link
          to="/gallery"
          className="flex items-center justify-between rounded-[26px] bg-white px-4 py-3.5 shadow-sm ring-1 ring-slate-200/70 transition active:scale-[0.99]"
        >
          <span className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <Library className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-[13px] font-semibold text-slate-900">Exercise gallery</span>
              <span className="block text-[11px] text-slate-500">{EXERCISES.length} moves with demo videos</span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </Link>

        <GlassCard>
          <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            <Dumbbell className="h-3.5 w-3.5" /> Exercises
          </div>
          <ul className="mt-3 space-y-2">
            {items.length === 0 && <li className="text-xs text-slate-500">Tap refresh to generate a workout for today.</li>}
            {items.map((item, index) => {
              const complete = doneNow.includes(index);
              return (
                <li key={`${item.label}-${index}`} className="space-y-2">
                  <div className="flex items-stretch gap-2">
                    <button
                      type="button"
                      onClick={() => toggle(index)}
                      className={`flex flex-1 items-start gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                        complete ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50/60 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                          complete ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 text-transparent"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-[13px] font-semibold text-slate-900">{item.label}</span>
                          <span className="text-[10px] text-slate-400">{item.meta}</span>
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">{item.detail}</span>
                      </span>
                    </button>
                    {item.exercise_id && (
                      <button
                        type="button"
                        onClick={() => setOpenVideo(openVideo === index ? null : index)}
                        aria-label={openVideo === index ? `Hide ${item.label} demo` : `Watch ${item.label}`}
                        className={`grid w-11 shrink-0 place-items-center rounded-2xl border transition ${
                          openVideo === index
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-emerald-600 hover:bg-slate-50"
                        }`}
                      >
                        {openVideo === index ? <X className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      </button>
                    )}
                    {item.exercise_id && (
                      <Link
                        to="/gallery/$categoryId"
                        params={{ categoryId: "full-body" }}
                        aria-label={`Open ${item.label} in the exercise gallery`}
                        className="grid w-11 shrink-0 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                  {item.exercise_id && openVideo === index && (
                    <WorkoutVideo
                      exerciseId={item.exercise_id}
                      videoUrl={videoFor(item.exercise_id)}
                      onGenerated={(id, url) => setMedia((prev) => ({ ...prev, [id]: url }))}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </GlassCard>

        <button
          type="button"
          onClick={finish}
          disabled={items.length === 0 || Boolean(log?.workout_done)}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-emerald-500 py-3 text-[13px] font-semibold text-white transition active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-500"
        >
          <Flame className="h-4 w-4" />
          {log?.workout_done ? "Workout logged for today" : "Finish workout"}
        </button>

        <div className="flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-[11px] text-amber-800 ring-1 ring-amber-100">
          <Flame className="h-4 w-4 text-amber-500" />
          Estimated burn {estimate} kcal · logged automatically when you finish every exercise.
        </div>
      </div>
    </PullToRefresh>
  );
}