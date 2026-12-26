import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/console/Panel";
import StatusPill from "@/components/console/StatusPill";
import PlanForm from "@/components/console/pricing/PlanForm";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/health";
import { TRACKS, trackLabel } from "@/lib/pricing";

const EMPTY = {
  plan: "",
  name: "",
  description: "",
  track: "bundle",
  currency: "USD",
  monthly: 0,
  quarterly: 0,
  six_month: 0,
  annual: 0,
  trial_days: 0,
  discount_percent: 0,
  promo_price: 0,
  promo_starts: "",
  promo_ends: "",
  setup_fee: 0,
  tax_percent: 0,
  ai_limit: 0,
  workout_limit: 0,
  max_devices: 0,
  nutrition_features: "",
  features: [],
  status: "active",
  sort_order: 99,
};

const TRACKED = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  six_month: "6 months",
  annual: "Annual",
  promo_price: "Promo price",
  discount_percent: "Discount %",
  setup_fee: "Setup fee",
  tax_percent: "Tax %",
};

export default function PlanPriceEditor() {
  const [rows, setRows] = useState([]);
  const [history, setHistory] = useState([]);
  const [draft, setDraft] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [track, setTrack] = useState("all");

  const load = useCallback(async () => {
    const [plans, changes] = await Promise.all([
      base44.entities.PlanPrice.list({ sort: "sort_order", limit: 50 }),
      base44.entities.PricingHistory.list({ sort: "-changed_at", limit: 8 }),
    ]);
    setRows(plans.items ?? []);
    setHistory(changes.items ?? []);
  }, []);

  useEffect(() => {
    load().catch((error) => console.error(error));
  }, [load]);

  function choose(row) {
    setIsNew(false);
    setDraft({ ...EMPTY, ...row });
  }

  function startNew() {
    setIsNew(true);
    setDraft({ ...EMPTY, track: track === "all" ? "bundle" : track, sort_order: rows.length + 1 });
  }

  function change(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    if (!draft) return;
    const id = String(draft.plan || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
    if (!id || !String(draft.name || "").trim()) {
      toast.error("A plan needs an id and a name.");
      return;
    }

    const payload = {
      plan: id,
      name: String(draft.name).trim(),
      description: draft.description || "",
      track: draft.track || "bundle",
      currency: (draft.currency || "USD").toUpperCase(),
      monthly: Number(draft.monthly) || 0,
      quarterly: Number(draft.quarterly) || 0,
      six_month: Number(draft.six_month) || 0,
      annual: Number(draft.annual) || 0,
      trial_days: Number(draft.trial_days) || 0,
      discount_percent: Number(draft.discount_percent) || 0,
      promo_price: Number(draft.promo_price) || 0,
      promo_starts: draft.promo_starts || "",
      promo_ends: draft.promo_ends || "",
      setup_fee: Number(draft.setup_fee) || 0,
      tax_percent: Number(draft.tax_percent) || 0,
      ai_limit: Number(draft.ai_limit) || 0,
      workout_limit: Number(draft.workout_limit) || 0,
      max_devices: Number(draft.max_devices) || 0,
      nutrition_features: draft.nutrition_features || "",
      features: (draft.features ?? []).map((line) => String(line).trim()).filter(Boolean),
      status: draft.status === "inactive" ? "inactive" : "active",
      sort_order: Number(draft.sort_order) || 99,
    };

    setSaving(true);
    try {
      const existing = rows.find((row) => row.plan === id) ?? null;
      if (existing) await base44.entities.PlanPrice.update(existing.id, payload);
      else await base44.entities.PlanPrice.create(payload);

      const changes = existing
        ? Object.keys(TRACKED)
            .filter((key) => String(existing[key] ?? "") !== String(payload[key] ?? ""))
            .map((key) => `${TRACKED[key]} ${existing[key] ?? 0} → ${payload[key]}`)
            .join("; ")
        : "Plan created";

      if (changes) {
        await base44.entities.PricingHistory.create({
          plan: id,
          plan_name: payload.name,
          summary: changes,
          changed_by: "VITALIQ Command",
          changed_at: new Date().toISOString(),
        });
      }

      await load();
      setIsNew(false);
      setDraft({ ...EMPTY, ...payload });
      toast.success(existing ? "Pricing saved" : "Plan created");
    } catch (error) {
      console.error(error);
      toast.error("Could not save this plan.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    const existing = rows.find((row) => row.plan === draft?.plan);
    if (!existing) return;
    try {
      await base44.entities.PlanPrice.delete(existing.id);
      await base44.entities.PricingHistory.create({
        plan: existing.plan,
        plan_name: existing.name,
        summary: "Plan deleted",
        changed_by: "VITALIQ Command",
        changed_at: new Date().toISOString(),
      });
      setDraft(null);
      await load();
      toast.success("Plan deleted");
    } catch (error) {
      console.error(error);
      toast.error("Could not delete this plan.");
    }
  }

  const visibleRows = track === "all" ? rows : rows.filter((row) => (row.track || "bundle") === track);

  return (
    <div className="space-y-4">
      <Panel
        title="Subscription plans"
        subtitle="Every charge the customer app shows comes from these records."
        action={
          <Button
            size="sm"
            onClick={startNew}
            className="h-8 rounded-full bg-cyan-400 px-3 text-[11px] font-semibold text-slate-950 hover:bg-cyan-300"
          >
            <Plus className="mr-1 h-3 w-3" /> New plan
          </Button>
        }
      >
        <div className="mb-3 flex flex-wrap gap-1.5">
          {[{ id: "all", short: "All plans" }, ...TRACKS].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTrack(option.id)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] transition ${
                track === option.id ? "bg-white/15 text-white" : "text-white/40 hover:text-white/70"
              }`}
            >
              {option.short}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {visibleRows.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => choose(row)}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                draft?.plan === row.plan && !isNew
                  ? "bg-cyan-400 text-slate-950"
                  : "border border-white/15 text-white/65 hover:bg-white/5"
              }`}
            >
              <span className="text-[9px] font-medium uppercase tracking-wider opacity-60">
                {TRACKS.find((entry) => entry.id === (row.track || "bundle"))?.short}
              </span>
              {row.name || row.plan}
              <StatusPill tone={row.status === "inactive" ? "gray" : "green"}>{row.status || "active"}</StatusPill>
            </button>
          ))}
          {visibleRows.length === 0 && (
            <p className="text-xs text-white/35">
              {rows.length === 0 ? "No plans yet. Create the first one." : "No plans on this track yet."}
            </p>
          )}
        </div>
      </Panel>

      {(draft || isNew) && (
        <Panel
          title={isNew ? "New plan" : `Edit ${draft?.name || draft?.plan}`}
          subtitle="Prices apply to new subscriptions and renewals from the next billing period."
          action={
            <div className="flex gap-2">
              {!isNew && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={remove}
                  className="h-8 rounded-full border-white/15 bg-transparent px-3 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/10"
                >
                  <Trash2 className="mr-1 h-3 w-3" /> Delete
                </Button>
              )}
              <Button
                size="sm"
                onClick={save}
                disabled={saving}
                className="h-8 rounded-full bg-cyan-400 px-3 text-[11px] font-semibold text-slate-950 hover:bg-cyan-300"
              >
                {saving ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Save className="mr-1 h-3 w-3" />} Save
              </Button>
            </div>
          }
        >
          <PlanForm draft={draft} onChange={change} isNew={isNew} />
        </Panel>
      )}

      <Panel title="Pricing history" subtitle="Every change, who made it and when">
        <div className="space-y-1.5">
          {history.length === 0 && <p className="text-xs text-white/35">No price changes recorded yet.</p>}
          {history.map((entry) => (
            <div key={entry.id} className="rounded-xl bg-white/[0.03] px-3 py-2">
              <p className="text-[12px] text-white/75">
                <span className="font-semibold text-white">{entry.plan_name || entry.plan}</span> · {entry.summary}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-white/30">
                {entry.changed_by || "VITALIQ Command"} · {formatDate(entry.changed_at)}
              </p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}