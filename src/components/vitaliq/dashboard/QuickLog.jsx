import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { todayISO } from "@/lib/health";

const INPUT =
  "h-11 w-full rounded-xl border-0 bg-slate-50 px-2.5 text-[13px] text-slate-900 ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500";

export default function QuickLog({ profile, today, onSaved }) {
  const [form, setForm] = useState({
    steps: today?.steps ?? "",
    water_l: today?.water_l ?? "",
    sleep_hours: today?.sleep_hours ?? "",
    calories_in: today?.calories_in ?? "",
  });
  const [saving, setSaving] = useState(false);
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  async function save() {
    if (!profile) return;
    setSaving(true);
    // Rollback target if the write fails.
    const previous = {
      steps: today?.steps ?? "",
      water_l: today?.water_l ?? "",
      sleep_hours: today?.sleep_hours ?? "",
      calories_in: today?.calories_in ?? "",
    };
    const payload = {
      profile_id: profile.id,
      steps: Number(form.steps) || 0,
      water_l: Number(form.water_l) || 0,
      sleep_hours: Number(form.sleep_hours) || 0,
      calories_in: Number(form.calories_in) || 0,
    };
    try {
      if (today) await base44.entities.DailyLog.update(today.id, payload);
      else await base44.entities.DailyLog.create({ ...payload, log_date: todayISO() });
      await onSaved?.();
      toast.success("Today's check-in saved");
    } catch (error) {
      console.error(error);
      setForm(previous);
      toast.error("Could not save your check-in.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
      <div className="flex items-center justify-between">
        <p className="font-heading text-[13px] font-bold text-slate-900">Today's check-in</p>
        <span className="text-[11px] text-slate-400">{todayISO()}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500">Steps</span>
          <input className={INPUT} type="number" value={form.steps} onChange={set("steps")} placeholder="0" />
        </label>
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500">Water (L)</span>
          <input className={INPUT} type="number" step="0.25" value={form.water_l} onChange={set("water_l")} placeholder="0" />
        </label>
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500">Sleep (h)</span>
          <input className={INPUT} type="number" step="0.5" value={form.sleep_hours} onChange={set("sleep_hours")} placeholder="0" />
        </label>
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500">Calories</span>
          <input className={INPUT} type="number" value={form.calories_in} onChange={set("calories_in")} placeholder="0" />
        </label>
      </div>
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-emerald-500 py-2 text-[12px] font-semibold text-white transition active:scale-[0.99] disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Save today's numbers
      </button>
    </section>
  );
}