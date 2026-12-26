import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { signUri } from "@/lib/files";
import { formatDate } from "@/lib/health";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import GlassCard from "@/components/vitaliq/GlassCard";
import StatGrid from "@/components/vitaliq/ui/StatGrid";
import EmptyState from "@/components/vitaliq/ui/EmptyState";
import LoadingBlock from "@/components/vitaliq/ui/LoadingBlock";
import { Button } from "@/components/ui/button";

function WorkoutProgress({ user }) {
  const [videos, setVideos] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [videoPage, planPage] = await Promise.all([
      base44.entities.WorkoutVideo.filter({ client_user_id: user.id }, { sort: "-created_date", limit: 60 }),
      base44.entities.WorkoutPlan.filter({ client_user_id: user.id }, { limit: 20 }),
    ]);
    setVideos(videoPage.items ?? []);
    setPlans(planPage.items ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load().catch((error) => console.error(error));
  }, [load]);

  async function open(video) {
    const url = await signUri(video.file_uri);
    if (url) window.open(url, "_blank");
  }

  const approved = videos.filter((v) => v.status === "approved").length;
  const needsWork = videos.filter((v) => v.status === "needs_work").length;

  return (
    <div className="space-y-4">
      <SubPageHeader title="Workout progress" subtitle="Technique reviews" />
      <StatGrid
        stats={[
          { label: "Submissions", value: videos.length },
          { label: "Technique approved", value: approved, tone: "text-emerald-600" },
          { label: "Needs work", value: needsWork, tone: "text-orange-500" },
          { label: "Plans", value: plans.length },
        ]}
      />

      {loading ? (
        <LoadingBlock />
      ) : videos.length === 0 ? (
        <EmptyState
          title="Nothing to review yet"
          description="Upload a set from My workout and your instructor's feedback appears here."
        />
      ) : (
        <div className="space-y-2">
          {videos.map((video) => (
            <GlassCard key={video.id} className="p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-slate-900">{video.exercise}</p>
                  <p className="text-[11px] text-slate-500">
                    {formatDate(video.created_date)} · {video.instructor_name || "AI coach"}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    video.status === "approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : video.status === "needs_work"
                        ? "bg-orange-50 text-orange-600"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {video.status.replace("_", " ")}
                </span>
              </div>
              {video.feedback && (
                <p className="mt-2 rounded-xl bg-slate-50 p-2.5 text-[11.5px] leading-relaxed text-slate-600">{video.feedback}</p>
              )}
              <Button
                variant="ghost"
                onClick={() => open(video)}
                className="mt-1 h-8 px-0 text-[11px] font-semibold text-emerald-600 hover:bg-transparent hover:text-emerald-700"
              >
                Watch submission
              </Button>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

export const Route = createFileRoute("/_authed/_app/gym/progress")({
  head: () => ({ meta: [{ title: "Workout progress — VITALIQ AI" }] }),
  component: ProgressPage,
});

function ProgressPage() {
  const { user, isLoadingAuth } = useAuth();
  if (isLoadingAuth || !user) return <LoadingBlock />;
  return <WorkoutProgress user={user} />;
}