import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import GalleryTopBar from "@/components/gallery/GalleryTopBar";
import GalleryTabs from "@/components/gallery/GalleryTabs";
import ProgressStats from "@/components/gallery/progress/ProgressStats";
import WeekBars from "@/components/gallery/progress/WeekBars";
import ActivityTrend from "@/components/gallery/progress/ActivityTrend";
import FormReviews from "@/components/gallery/progress/FormReviews";
import WeightBodyFatChart from "@/components/vitaliq/WeightBodyFatChart";
import { useVitaliq } from "@/hooks/useVitaliq";
import { shiftISO, todayISO } from "@/lib/health";

export const Route = createFileRoute("/_authed/_app/gallery/progress")({
  head: () => ({
    meta: [
      { title: "My Progress — VITALIQ AI" },
      { name: "description", content: "Your training streak, weekly activity and AI form reviews in the exercise gallery." },
    ],
  }),
  component: ProgressScreen,
});

const WEEK = 7;
const TREND = 14;

// Consecutive training days, counting back from today (or yesterday if today is still open).
function streakOf(byDay) {
  let cursor = byDay[todayISO()]?.workout_done ? 0 : 1;
  let streak = 0;
  while (cursor < 60) {
    if (byDay[shiftISO(-cursor)]?.workout_done) {
      streak += 1;
      cursor += 1;
    } else break;
  }
  return streak;
}

function ProgressScreen() {
  const { loading, logs, measurements } = useVitaliq();
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    let alive = true;
    base44.entities.TrainerSession.list("-created_date", 6)
      .then((records) => alive && setSessions(records ?? []))
      .catch((error) => console.error(error));
    return () => {
      alive = false;
    };
  }, []);

  const byDay = Object.fromEntries(logs.map((log) => [log.log_date, log]));
  const days = Array.from({ length: WEEK }, (_, index) => {
    const day = shiftISO(-(WEEK - 1 - index));
    return { day, log: byDay[day] ?? null };
  });

  const trendDays = Array.from({ length: TREND }, (_, index) => {
    const day = shiftISO(-(TREND - 1 - index));
    return { day, log: byDay[day] ?? null };
  });

  const workouts = days.filter(({ log }) => log?.workout_done).length;
  const burned = days.reduce((total, { log }) => total + (Number(log?.calories_burned) || 0), 0);
  const scored = sessions.filter((session) => Number.isFinite(Number(session.form_score)));
  const formScore = scored.length
    ? Math.round(scored.reduce((total, session) => total + Number(session.form_score), 0) / scored.length)
    : null;

  return (
    <div className="space-y-5">
      <GalleryTopBar title="Exercise Gallery" backTo="/" />
      <GalleryTabs />

      {loading ? (
        <div className="space-y-3">
          <div className="h-20 animate-pulse rounded-2xl bg-white/70" />
          <div className="h-32 animate-pulse rounded-[24px] bg-white/70" />
          <div className="h-16 animate-pulse rounded-2xl bg-white/70" />
        </div>
      ) : (
        <>
          <ProgressStats workouts={workouts} streak={streakOf(byDay)} formScore={formScore} />
          <WeekBars days={days} total={burned} />
          <WeightBodyFatChart measurements={measurements} />
          <ActivityTrend days={trendDays} />
          <FormReviews sessions={sessions} />
        </>
      )}
    </div>
  );
}