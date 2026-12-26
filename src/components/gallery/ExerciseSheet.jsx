import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Clock, Dumbbell, Loader2, Play, Sparkles, Target } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { generateExerciseVideo } from "@/lib/server-fns";
import { CATEGORY_LABEL } from "@/lib/exerciseCatalog";
import { durationFor, equipmentFor, musclesFor, stepsFor } from "@/lib/gallery";

export default function ExerciseSheet({ exercise, videoUrl, open, onOpenChange, onGenerated }) {
  const [rendered, setRendered] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const generate = useServerFn(generateExerciseVideo);

  if (!exercise) return null;
  const src = rendered || videoUrl;

  async function handleGenerate() {
    setBusy(true);
    setError("");
    try {
      const result = await generate({
        data: {
          exerciseId: exercise.id,
          name: exercise.name,
          cue: exercise.desc,
          category: CATEGORY_LABEL[exercise.cat],
        },
      });
      setRendered(result.video_url);
      onGenerated?.(exercise.id, result.video_url);
    } catch {
      setError("The render did not finish. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  const facts = [
    { icon: Target, label: "Level", value: exercise.level },
    { icon: Clock, label: "Duration", value: durationFor(exercise) },
    { icon: Dumbbell, label: "Equipment", value: equipmentFor(exercise) },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-3xl border-0 bg-white p-0 text-slate-900 [&>button]:text-white [&>button]:opacity-100">
        <div className="light-native relative aspect-video w-full bg-slate-900">
          {src ? (
            <video src={src} className="h-full w-full object-cover" autoPlay muted loop playsInline controls />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-500/20 text-emerald-300">
                <Sparkles className="h-4 w-4" />
              </span>
              {busy ? (
                <p className="flex items-center gap-2 text-[12px] text-white/70">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Rendering your demo…
                </p>
              ) : (
                <>
                  <p className="font-heading text-[13px] font-semibold text-white">No demo clip yet</p>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="light-native mt-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-500 px-4 text-[12px] font-semibold text-white"
                  >
                    <Play className="h-3 w-3 fill-white" /> Generate AI video
                  </button>
                  {error ? <p className="text-[11px] text-rose-300">{error}</p> : null}
                </>
              )}
            </div>
          )}
        </div>

        <div className="p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-600">
            {CATEGORY_LABEL[exercise.cat]}
          </p>
          <DialogTitle className="mt-1 font-heading text-xl font-bold text-slate-900">{exercise.name}</DialogTitle>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl bg-slate-50 p-2 text-center ring-1 ring-slate-100">
                <Icon className="mx-auto h-3.5 w-3.5 text-emerald-600" />
                <p className="mt-1 truncate text-[11px] font-semibold capitalize text-slate-900">{value}</p>
                <p className="text-[10px] text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[12px] text-slate-600">
            <span className="font-semibold text-slate-900">Target muscles:</span> {musclesFor(exercise)}
          </p>

          <p className="mt-4 font-heading text-[13px] font-bold text-slate-900">How to do it</p>
          <ol className="mt-2 space-y-1.5">
            {stepsFor(exercise).map((step, index) => (
              <li key={step} className="flex gap-2 text-[12px] leading-relaxed text-slate-600">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <Link
            to="/trainer/live"
            className="mt-4 flex h-12 items-center justify-center rounded-full bg-emerald-500 text-[14px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(16,185,129,0.9)] transition active:scale-[0.99]"
          >
            Start Workout
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}