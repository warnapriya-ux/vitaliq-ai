import GlassCard from "@/components/vitaliq/GlassCard";

export default function JourneyProgress({ done, total }) {
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <GlassCard className="bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 ring-0">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/75">Your progress</p>
          <p className="mt-1 font-heading text-[22px] font-bold text-white">
            {done} <span className="text-[15px] font-semibold text-white/70">of {total} stages</span>
          </p>
        </div>
        <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white">{pct}%</span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/25">
        <div
          className="h-full rounded-full bg-white transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="mt-3 text-[11.5px] leading-relaxed text-white/80">
        Every stage unlocks the next: the more you log, the sharper your AI plans and coaching become.
      </p>
    </GlassCard>
  );
}