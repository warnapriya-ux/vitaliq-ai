import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, ChevronRight, FileVideo, ScanFace } from "lucide-react";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import GlassCard from "@/components/vitaliq/GlassCard";
import SectionTitle from "@/components/vitaliq/ui/SectionTitle";
import RecentSessions from "@/components/trainer/RecentSessions";
import WeeklyFormSummary from "@/components/trainer/WeeklyFormSummary";

export const Route = createFileRoute("/_authed/_app/trainer/")({
  head: () => ({ meta: [{ title: "AI Personal Trainer — VITALIQ AI" }] }),
  component: TrainerHub,
});

const MODES = [
  {
    to: "/trainer/live",
    icon: Camera,
    title: "Camera form check",
    detail: "Pose tracking counts your reps, scores your technique and speaks corrections while you train.",
    card: "bg-emerald-50 ring-emerald-100",
    icon_tone: "bg-white text-emerald-600",
  },
  {
    to: "/trainer/video",
    icon: FileVideo,
    title: "Video form analysis",
    detail: "Upload a set you already filmed and get a full written breakdown with corrective drills.",
    card: "bg-orange-50 ring-orange-100",
    icon_tone: "bg-white text-orange-500",
  },
];

function TrainerHub() {
  return (
    <div className="space-y-5">
      <SubPageHeader subtitle="AI personal trainer" title="Train your form" />

      {MODES.map(({ to, icon: Icon, title, detail, card, icon_tone }) => (
        <Link key={to} to={to} className="block transition active:scale-[0.99]">
          <div className={`rounded-3xl p-4 ring-1 ${card}`}>
            <div className="flex items-start gap-3">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${icon_tone}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-[14px] font-bold text-slate-900">{title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{detail}</p>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-300" />
            </div>
          </div>
        </Link>
      ))}

      <WeeklyFormSummary />

      <GlassCard>
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          <ScanFace className="h-3.5 w-3.5" /> How a live check works
        </div>
        <ol className="mt-3 space-y-2 text-[12px] leading-relaxed text-slate-600">
          <li>
            <span className="font-semibold text-emerald-600">1.</span> Prop your phone two metres away with your whole body in frame.
          </li>
          <li>
            <span className="font-semibold text-emerald-600">2.</span> Pick the movement and start the set. The skeleton overlay confirms the model sees you.
          </li>
          <li>
            <span className="font-semibold text-emerald-600">3.</span> Reps, depth and form score update live, and the voice coach calls out corrections.
          </li>
          <li>
            <span className="font-semibold text-emerald-600">4.</span> Finish the set and it is saved to your training history.
          </li>
        </ol>
      </GlassCard>

      <section>
        <SectionTitle>Recent sessions</SectionTitle>
        <RecentSessions />
      </section>

      <p className="px-1 text-[11px] leading-relaxed text-slate-400">
        Form feedback is general training guidance, not medical advice. Stop if you feel pain and check with a clinician.
      </p>
    </div>
  );
}