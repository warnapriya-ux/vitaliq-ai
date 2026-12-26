import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Loader2, Ruler, Sparkles, TrendingDown } from "lucide-react";
import PageTitle from "@/components/vitaliq/PageTitle";
import GlassCard from "@/components/vitaliq/GlassCard";
import PullToRefresh from "@/components/vitaliq/PullToRefresh";
import WeightBodyFatChart from "@/components/vitaliq/WeightBodyFatChart";
import StatGrid from "@/components/vitaliq/ui/StatGrid";
import EmptyState from "@/components/vitaliq/ui/EmptyState";
import { useVitaliq } from "@/hooks/useVitaliq";
import { askCoach as askCoachFn } from "@/lib/server-fns";
import { bmi, bmiLabel, formatDate, profileSummary, recentSummary } from "@/lib/health";

export const Route = createFileRoute("/_authed/_app/insights")({
  head: () => ({ meta: [{ title: "VITALIQ Insights — Progress" }] }),
  component: InsightsPage,
});

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 12,
  color: "#0f172a",
  fontSize: 11,
};

function InsightsPage() {
  const { profile, measurements, logs, reload } = useVitaliq();
  const askCoach = useServerFn(askCoachFn);
  const [insight, setInsight] = useState("");
  const [busy, setBusy] = useState(false);

  const withWeight = measurements.filter((m) => typeof m.weight === "number");
  const latest = withWeight[withWeight.length - 1] ?? null;
  const first = withWeight[0] ?? null;
  const index = bmi(latest?.weight ?? profile?.current_weight, profile?.height_cm);
  const lost = first && latest ? Math.round((first.weight - latest.weight) * 10) / 10 : 0;

  const weightData = withWeight.map((m) => ({ date: String(m.measured_on).slice(5), weight: m.weight }));
  const adherenceData = [...logs].reverse().map((l) => ({ date: String(l.log_date).slice(5), value: l.diet_adherence ?? 0 }));

  async function review() {
    setBusy(true);
    try {
      const res = await askCoach({
        data: {
          question: "Review my progress and tell me what to adjust this week.",
          profileSummary: profileSummary(profile, latest),
          recentSummary: recentSummary(logs),
          mode: "insight",
        },
      });
      setInsight(res.reply);
    } catch (error) {
      console.error(error);
      setInsight("The progress review is unavailable right now. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PullToRefresh onRefresh={reload} light>
      <div className="space-y-5">
        <PageTitle
          eyebrow="Vitaliq Insights"
          title="Your progress"
          subtitle="Every measurement and logged day shapes the plan you get next."
        />

        <StatGrid
          columns={3}
          stats={[
            { label: "Weight change", value: `${lost > 0 ? "−" : ""}${Math.abs(lost)} kg`, tone: "text-emerald-600" },
            { label: "BMI", value: index ?? "—", hint: bmiLabel(index) },
            {
              label: "To target",
              value:
                latest && profile?.target_weight
                  ? `${Math.round((latest.weight - profile.target_weight) * 10) / 10} kg`
                  : "—",
              tone: "text-orange-500",
            },
          ]}
        />

        <WeightBodyFatChart measurements={measurements} />

        <GlassCard>
          <div className="flex items-center justify-between gap-3">
            <p className="font-heading text-[15px] font-bold text-slate-900">Weight trend</p>
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
              <TrendingDown className="h-3 w-3" /> downward
            </span>
          </div>
          {weightData.length < 2 ? (
            <p className="mt-4 pb-2 text-center text-[12px] leading-relaxed text-slate-500">
              Log two weigh-ins to draw your trend line.
            </p>
          ) : (
            <div className="mt-3 h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="date" minTickGap={14} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} tickMargin={6} />
                  <YAxis width={34} domain={["dataMin - 2", "dataMax + 1"]} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3, fill: "#10b981" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <p className="font-heading text-[15px] font-bold text-slate-900">Diet adherence</p>
          <div className="mt-3 h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={adherenceData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="date" minTickGap={14} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} tickMargin={6} />
                <YAxis width={34} domain={[0, 100]} ticks={[0, 50, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="url(#adherence)" />
                <defs>
                  <linearGradient id="adherence" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#0d9488" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {measurements.length === 0 ? (
          <EmptyState
            icon={Ruler}
            title="No measurements yet"
            description="Add your weight and body measurements from your profile to start the record."
          />
        ) : (
          <GlassCard>
            <div className="flex items-center justify-between">
              <p className="font-heading text-[15px] font-bold text-slate-900">Body measurements</p>
              <span className="text-[11px] text-slate-400">{measurements.length} records</span>
            </div>
            <div className="mt-3 space-y-2">
              {[...measurements].reverse().slice(0, 4).map((m) => (
                <div key={m.id} className="rounded-2xl bg-slate-50 px-3 py-2.5">
                  <div className="flex items-baseline justify-between gap-2 text-[12px]">
                    <span className="text-slate-500">{formatDate(m.measured_on)}</span>
                    <span className="font-semibold text-slate-900">{m.weight ?? "—"} kg</span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-tight text-slate-500">
                    Waist {m.waist ?? "—"} cm · Body fat {m.body_fat ?? "—"}%
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        <GlassCard className="bg-gradient-to-br from-emerald-50 via-white to-white ring-emerald-100">
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-center gap-1.5 font-heading text-[15px] font-bold leading-snug text-slate-900">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" /> AI progress review
            </p>
            <button
              type="button"
              onClick={review}
              disabled={busy}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 px-4 text-[12px] font-semibold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Analyse"}
            </button>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
            {insight || "Let VITALIQ Health analyse your trend and suggest this week's adjustment."}
          </p>
        </GlassCard>
      </div>
    </PullToRefresh>
  );
}