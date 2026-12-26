import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Footprints } from "lucide-react";

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 12,
  color: "#0f172a",
  fontSize: 11,
};

export default function ActivityTrend({ days }) {
  const data = days.map(({ day, log }) => ({ date: day.slice(5), steps: Number(log?.steps) || 0 }));
  const average = Math.round(data.reduce((total, entry) => total + entry.steps, 0) / Math.max(1, data.length));
  const best = Math.max(0, ...data.map((entry) => entry.steps));

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-[15px] font-bold text-slate-900">Daily steps</h2>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
          <Footprints className="h-3.5 w-3.5" /> {average.toLocaleString("en-US")} avg
        </span>
      </div>
      <p className="mt-0.5 text-[11px] text-slate-500">
        Last {days.length} days · best day {best.toLocaleString("en-US")}
      </p>

      <div className="mt-3 h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="stepsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#eef2f7" vertical={false} />
            <XAxis
              dataKey="date"
              minTickGap={18}
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickMargin={6}
            />
            <YAxis
              width={40}
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => (value >= 1000 ? `${Math.round(value / 1000)}k` : value)}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value) => [`${Number(value).toLocaleString("en-US")} steps`, "Steps"]}
            />
            <Area
              type="monotone"
              dataKey="steps"
              stroke="#10b981"
              strokeWidth={2.5}
              fill="url(#stepsFill)"
              dot={false}
              activeDot={{ r: 4, fill: "#10b981" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}