import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";
import { CalendarCheck, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { signUri, uploadPrivate } from "@/lib/files";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import GlassCard from "@/components/vitaliq/GlassCard";
import SelectSheet from "@/components/vitaliq/SelectSheet";
import EmptyState from "@/components/vitaliq/ui/EmptyState";
import LoadingBlock from "@/components/vitaliq/ui/LoadingBlock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const fieldLabel = "text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500";

export default function MyWorkout({ user }) {
  const [link, setLink] = useState(null);
  const [plans, setPlans] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [exercise, setExercise] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [linkPage, planPage, videoPage] = await Promise.all([
      base44.entities.GymClient.filter({ client_user_id: user.id }, { sort: "-created_date", limit: 20 }),
      base44.entities.WorkoutPlan.filter({ client_user_id: user.id }, { sort: "-created_date", limit: 20 }),
      base44.entities.WorkoutVideo.filter({ client_user_id: user.id }, { sort: "-created_date", limit: 20 }),
    ]);
    setLink((linkPage.items ?? []).find((l) => l.status === "active") ?? null);
    setPlans(planPage.items ?? []);
    setVideos(videoPage.items ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load().catch((error) => console.error(error));
  }, [load]);

  async function submitVideo() {
    if (!file || !exercise) {
      toast.error("Choose an exercise and attach your video.");
      return;
    }
    setSaving(true);
    try {
      const fileUri = await uploadPrivate(file);
      await base44.entities.WorkoutVideo.create({
        instructor_id: link?.instructor_id || "",
        instructor_user_id: link?.instructor_user_id || "",
        instructor_name: link?.instructor_name || "",
        client_user_id: user.id,
        client_name: user.full_name || "Member",
        exercise,
        note,
        file_uri: fileUri,
        status: "submitted",
      });
      toast.success(link ? "Sent to your instructor." : "Saved. Your instructor will see it once you connect.");
      setFile(null);
      setExercise("");
      setNote("");
      await load();
    } catch (error) {
      toast.error("Upload failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function play(video) {
    const url = await signUri(video.file_uri);
    if (url) window.open(url, "_blank");
  }

  const approved = plans.filter((p) => p.status === "approved");
  const current = approved[0] ?? plans[0];

  return (
    <div className="space-y-4">
      <SubPageHeader title="My workout" subtitle="Plan & coach review" />

      <GlassCard>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">Your instructor</p>
        {link ? (
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-heading text-[14px] font-bold text-slate-900">{link.instructor_name}</p>
              <p className="text-[11.5px] text-slate-500">Connected {link.started_on}</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700">Active</span>
          </div>
        ) : (
          <div className="mt-1.5">
            <p className="text-[12.5px] leading-relaxed text-slate-500">
              You are training with the AI coach. Connect a gym instructor for a human plan.
            </p>
            <Link to="/gym/find" className="mt-2 inline-flex text-[12.5px] font-semibold text-emerald-600">
              Find a gym instructor →
            </Link>
          </div>
        )}
      </GlassCard>

      {loading ? (
        <LoadingBlock className="h-48" />
      ) : current ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {current.status === "approved" ? "Approved plan" : "Draft plan"}
              </p>
              <h2 className="font-heading text-[18px] font-bold text-slate-900">{current.title}</h2>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-semibold text-slate-500">
              {current.days?.length ?? 0} days
            </span>
          </div>
          {current.summary && <p className="text-[12.5px] leading-relaxed text-slate-500">{current.summary}</p>}
          {(current.days || []).map((day) => (
            <GlassCard key={day.day}>
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-emerald-600" />
                <p className="font-heading text-[14px] font-bold text-slate-900">{day.day}</p>
                <span className="ml-auto text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">{day.focus}</span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {(day.exercises || []).map((exerciseItem, index) => (
                  <li key={`${day.day}-${index}`} className="rounded-2xl bg-slate-50 p-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[12.5px] font-medium text-slate-800">{exerciseItem.name}</p>
                      <p className="shrink-0 text-[11px] font-semibold text-emerald-600">
                        {exerciseItem.sets} × {exerciseItem.reps}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Rest {exerciseItem.rest}
                      {exerciseItem.notes ? ` · ${exerciseItem.notes}` : ""}
                      {exerciseItem.ai_generated ? " · AI suggested" : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState title="No plan yet" description="Your instructor's plan appears here once it is approved." />
      )}

      <GlassCard className="space-y-3" id="upload">
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-emerald-600" />
          <p className="font-heading text-[15px] font-bold text-slate-900">Upload workout video</p>
        </div>
        <p className="text-[11.5px] leading-relaxed text-slate-500">
          Record a set and send it to your instructor for a technique review. Videos are stored privately.
        </p>
        <SelectSheet
          label="Exercise"
          value={exercise}
          onChange={setExercise}
          options={[
            "Squat",
            "Deadlift",
            "Bench press",
            "Overhead press",
            "Barbell row",
            "Lunge",
            "Push-up",
            "Pull-up",
            "Plank",
            "Kettlebell swing",
          ].map((item) => ({ value: item, label: item }))}
        />
        <Input
          value={exercise}
          onChange={(event) => setExercise(event.target.value)}
          placeholder="Or type the exercise, e.g. Back squat"
        />
        <label className="flex h-11 cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[12px] text-slate-500 transition hover:border-emerald-300 hover:text-slate-700">
          {file ? file.name : "Attach video file"}
          <input
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <div className="space-y-1.5">
          <Label className={fieldLabel}>Note for your instructor</Label>
          <Textarea
            rows={2}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Felt my lower back rounding on the last reps."
          />
        </div>
        <Button
          onClick={submitVideo}
          disabled={saving}
          className="h-11 w-full rounded-full bg-emerald-500 text-[13.5px] font-semibold text-white hover:bg-emerald-600"
        >
          {saving ? "Uploading…" : "Submit to instructor"}
        </Button>
      </GlassCard>

      <div className="space-y-2">
        <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">Your submissions</p>
        {videos.length === 0 && <p className="text-[12px] text-slate-500">No videos submitted yet.</p>}
        {videos.map((video) => (
          <div key={video.id} className="rounded-2xl bg-white p-3.5 ring-1 ring-slate-900/5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-[12.5px] font-semibold text-slate-900">{video.exercise}</p>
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
              <p className="mt-1.5 rounded-xl bg-slate-50 p-2.5 text-[11.5px] leading-relaxed text-slate-600">{video.feedback}</p>
            )}
            <button onClick={() => play(video)} className="mt-1.5 text-[11px] font-semibold text-emerald-600">
              Open video
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_authed/_app/gym/my-workout")({
  head: () => ({ meta: [{ title: "My workout — VITALIQ AI" }] }),
  component: MyWorkoutPage,
});

function MyWorkoutPage() {
  const { user, isLoadingAuth } = useAuth();
  if (isLoadingAuth || !user) return <LoadingBlock />;
  return <MyWorkout user={user} />;
}