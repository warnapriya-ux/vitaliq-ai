import Kpi from "@/components/console/Kpi";
import Panel from "@/components/console/Panel";

const money = (currency, value) =>
  `${currency} ${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function CurrencyRows({ map, empty }) {
  const rows = Object.entries(map ?? {}).filter(([, value]) => Number(value) !== 0);
  if (rows.length === 0) return <p className="text-[11px] text-white/35">{empty}</p>;
  return (
    <div className="space-y-1">
      {rows.map(([currency, value]) => (
        <div key={currency} className="flex items-center justify-between gap-2 text-[12px]">
          <span className="text-white/45">{currency}</span>
          <span className="font-semibold text-white/85">{money(currency, value)}</span>
        </div>
      ))}
    </div>
  );
}

function Breakdown({ title, data, empty }) {
  const currencies = Object.entries(data ?? {});
  return (
    <Panel title={title} subtitle="Paid revenue, kept separate per currency">
      <div className="space-y-3">
        {currencies.length === 0 && <p className="text-[11px] text-white/35">{empty}</p>}
        {currencies.map(([currency, groups]) => (
          <div key={currency}>
            <p className="text-[10px] uppercase tracking-[0.14em] text-white/35">{currency}</p>
            <div className="mt-1 space-y-1">
              {Object.entries(groups).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="capitalize text-white/50">{key.replace(/_/g, " ")}</span>
                  <span className="font-semibold text-white/85">{money(currency, value)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function BillingKpis({ summary }) {
  if (!summary) {
    return <p className="text-xs text-white/35">Loading billing figures…</p>;
  }
  const { counts, mrr, arr, collected, byMethod, byPlan } = summary;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Active subscriptions" value={counts.active} hint="currently paying" />
        <Kpi
          label="Awaiting verification"
          value={counts.awaitingVerification}
          accent="text-amber-300"
          hint="payments to review"
        />
        <Kpi label="Open checkouts" value={counts.openRequests} hint="started, not paid" />
        <Kpi label="Expired" value={counts.expired} accent="text-rose-300" hint="renewal lapsed" />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Panel title="Monthly recurring revenue" subtitle="Normalised from each billing cycle">
          <CurrencyRows map={mrr} empty="No active subscriptions yet." />
        </Panel>
        <Panel title="Annual recurring revenue" subtitle="MRR × 12 per currency">
          <CurrencyRows map={arr} empty="No active subscriptions yet." />
        </Panel>
        <Panel title="Total collected" subtitle="Verified payments only">
          <CurrencyRows map={collected} empty="No verified payments yet." />
          <p className="mt-2 text-[11px] text-white/35">
            Failed {counts.failed} · Refunded {counts.refunded}
          </p>
        </Panel>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Breakdown title="Revenue by payment method" data={byMethod} empty="No verified payments yet." />
        <Breakdown title="Revenue by plan" data={byPlan} empty="No verified payments yet." />
      </div>
    </div>
  );
}