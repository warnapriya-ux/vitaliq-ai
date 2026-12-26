import { useEffect, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";
import GlassCard from "@/components/vitaliq/GlassCard";
import { setVoiceEnabled, speak, speakSequence, stopVoice } from "@/lib/voiceCoach";

const SEVERITY = {
  high: "bg-rose-50 ring-rose-100",
  medium: "bg-orange-50 ring-orange-100",
  low: "bg-slate-50 ring-slate-100",
};

// What the voice coach reads out loud after a video review.
function coachingLines(analysis) {
  if (!analysis) return [];
  const score = Math.round(Number(analysis.form_score) || 0);
  const fixes = (analysis.issues ?? []).slice(0, 2).map((issue) => issue.fix || issue.issue);
  return [
    `Form score ${score} out of 100.`,
    analysis.summary,
    ...fixes,
    ...(analysis.cues ?? []).slice(0, 3),
    "That is your review. Go again and keep it clean.",
  ].filter((line) => typeof line === "string" && line.trim().length > 0);
}

export default function AnalysisResult({ analysis, durationSec }) {
  const [voice, setVoice] = useState(true);

  useEffect(() => () => stopVoice(), []);

  useEffect(() => {
    setVoiceEnabled(voice);
    if (!analysis || !voice) {
      stopVoice();
      return;
    }
    speakSequence(coachingLines(analysis));
  }, [analysis, voice]);

  if (!analysis) return null;

  const issues = Array.isArray(analysis.issues) ? analysis.issues : [];
  const cues = Array.isArray(analysis.cues) ? analysis.cues : [];
  const drills = Array.isArray(analysis.drills) ? analysis.drills : [];
  const score = Math.round(Number(analysis.form_score) || 0);

  return (
    <div className="space-y-3">
      <GlassCard className="bg-orange-50 ring-orange-100">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-orange-600">Form report</p>
            <p className="mt-1 font-heading text-[16px] font-bold text-slate-900">{analysis.exercise_detected || "Movement"}</p>
            <p className="mt-1 text-[11.5px] text-slate-600">
              {analysis.reps_estimate ?? 0} reps detected
              {durationSec ? ` · ${Math.round(durationSec)}s clip` : ""}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p
              className={`font-heading text-[30px] font-bold leading-none ${
                score >= 80 ? "text-emerald-600" : score >= 65 ? "text-orange-500" : "text-rose-600"
              }`}
            >
              {score}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">form</p>
          </div>
        </div>

        {analysis.summary && <p className="mt-3 text-[12.5px] leading-relaxed text-slate-600">{analysis.summary}</p>}

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setVoice(true);
              setVoiceEnabled(true);
              speakSequence(coachingLines(analysis));
            }}
            className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-[11.5px] font-semibold text-white shadow-sm"
          >
            <Play className="h-3 w-3" /> Play voice coaching
          </button>
          <button
            type="button"
            onClick={() => setVoice((value) => !value)}
            aria-label={voice ? "Mute voice coaching" : "Unmute voice coaching"}
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200"
          >
            {voice ? <Volume2 className="h-3.5 w-3.5 text-emerald-600" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>
      </GlassCard>

      {issues.length > 0 && (
        <GlassCard>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">What to fix</p>
          <ul className="mt-3 space-y-2">
            {issues.map((issue, index) => (
              <li key={`${issue.area}-${index}`} className={`rounded-2xl px-3 py-2.5 ring-1 ${SEVERITY[issue.severity] ?? SEVERITY.low}`}>
                <p className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-slate-900">
                  {issue.area}
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">{issue.severity}</span>
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">{issue.issue}</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-emerald-700">Fix: {issue.fix}</p>
              </li>
            ))}
          </ul>
        </GlassCard>
      )}

      {cues.length > 0 && (
        <GlassCard>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">Say this next set</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {cues.map((cue, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setVoice(true);
                  setVoiceEnabled(true);
                  speak(cue);
                }}
                className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-2 text-left text-[11.5px] font-medium text-emerald-800 ring-1 ring-emerald-100 transition hover:bg-emerald-100"
              >
                <Volume2 className="h-3 w-3 shrink-0" /> {cue}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10.5px] text-slate-400">Tap a cue to hear it spoken.</p>
        </GlassCard>
      )}

      {drills.length > 0 && (
        <GlassCard>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">Corrective drills</p>
          <ul className="mt-3 space-y-2">
            {drills.map((drill, index) => (
              <li key={index} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                <span className="text-[12.5px] text-slate-800">{drill.name}</span>
                <span className="shrink-0 text-[10.5px] text-slate-500">{drill.dose}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      )}
    </div>
  );
}