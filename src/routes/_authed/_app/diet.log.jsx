import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { uploadPrivate } from "@/lib/files";
import { todayISO, formatDate } from "@/lib/health";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import GlassCard from "@/components/vitaliq/GlassCard";
import LoadingBlock from "@/components/vitaliq/ui/LoadingBlock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const num = (value) => (value === "" ? undefined : Number(value));
const fieldLabel = "text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500";

function NutritionLog({ user }) {
  const [entry, setEntry] = useState(null);
  const [link, setLink] = useState(null);
  const [plannedMeals, setPlannedMeals] = useState(5);
  const [logs, setLogs] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    weight: "",
    meals_completed: "3",
    water_l: "",
    hunger: "3",
    activity: "",
    difficulties: "",
    note: "",
  });

  const load = useCallback(async () => {
    const [logPage, linkPage, planPage] = await Promise.all([
      base44.entities.DailyDietLog.filter({ client_user_id: user.id }, { sort: "-log_date", limit: 30 }),
      base44.entities.DietitianClient.filter({ client_user_id: user.id }, { limit: 20 }),
      base44.entities.DietPlan.filter({ client_user_id: user.id }, { sort: "-created_date", limit: 5 }),
    ]);
    const items = logPage.items ?? [];
    setLogs(items);
    const todayEntry = items.find((item) => item.log_date === todayISO()) ?? null;
    setEntry(todayEntry);
    if (todayEntry) {
      setForm({
        weight: todayEntry.weight ?? "",
        meals_completed: String(todayEntry.meals_completed ?? 3),
        water_l: todayEntry.water_l ?? "",
        hunger: String(todayEntry.hunger ?? 3),
        activity: todayEntry.activity ?? "",
        difficulties: todayEntry.difficulties ?? "",
        note: todayEntry.note ?? "",
      });
    }
    const activeLink = (linkPage.items ?? []).find((l) => l.status === "active") ?? null;
    setLink(activeLink);
    const plan = (planPage.items ?? []).find((p) => p.status === "approved");
    const todayPlan = plan?.days?.find((d) => d.day?.toLowerCase().includes(new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase()));
    const meals = (todayPlan?.meals ?? plan?.days?.[0]?.meals ?? []).length;
    setPlannedMeals(meals || 5);
  }, [user]);

  useEffect(() => {
    load().catch((error) => console.error(error));
  }, [load]);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setSaving(true);
    try {
      let photoUri = entry?.photo_uri || "";
      if (photo) photoUri = await uploadPrivate(photo);
      const payload = {
        client_user_id: user.id,
        client_name: user.full_name || "Member",
        dietitian_id: link?.dietitian_id || "",
        dietitian_user_id: link?.dietitian_user_id || "",
        log_date: todayISO(),
        weight: num(form.weight),
        meals_completed: num(form.meals_completed),
        meals_planned: plannedMeals,
        water_l: num(form.water_l),
        hunger: num(form.hunger),
        activity: form.activity,
        difficulties: form.difficulties,
        note: form.note,
        photo_uri: photoUri,
      };
      if (entry) await base44.entities.DailyDietLog.update(entry.id, payload);
      else await base44.entities.DailyDietLog.create(payload);
      toast.success("Today's nutrition saved.");
      setPhoto(null);
      await load();
    } catch (error) {
      toast.error("Could not save today's log.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <SubPageHeader title="Daily nutrition" subtitle={link ? link.dietitian_name : "Self tracking"} />

      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-heading text-[15px] font-bold text-slate-900">Today · {formatDate(todayISO())}</p>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-[10.5px] font-semibold text-slate-500">
            {plannedMeals} meals planned
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <Label className={fieldLabel}>Weight (kg)</Label>
            <Input inputMode="decimal" value={form.weight} onChange={(e) => set("weight", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className={fieldLabel}>Meals completed</Label>
            <Input inputMode="numeric" value={form.meals_completed} onChange={(e) => set("meals_completed", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className={fieldLabel}>Water (litres)</Label>
            <Input inputMode="decimal" value={form.water_l} onChange={(e) => set("water_l", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className={fieldLabel}>Hunger (1–5)</Label>
            <Input inputMode="numeric" value={form.hunger} onChange={(e) => set("hunger", e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className={fieldLabel}>Daily activity</Label>
          <Input value={form.activity} onChange={(e) => set("activity", e.target.value)} placeholder="45 min walk, office day" />
        </div>
        <div className="space-y-1.5">
          <Label className={fieldLabel}>Difficulties</Label>
          <Input value={form.difficulties} onChange={(e) => set("difficulties", e.target.value)} placeholder="Late meetings, missed afternoon snack" />
        </div>
        <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[12px] text-slate-500 transition hover:border-emerald-300 hover:text-slate-700">
          <Camera className="h-4 w-4" />
          {photo ? photo.name : entry?.photo_uri ? "Replace meal photo" : "Add a meal photo"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </label>
        <div className="space-y-1.5">
          <Label className={fieldLabel}>Notes for your dietitian</Label>
          <Textarea rows={2} value={form.note} onChange={(e) => set("note", e.target.value)} />
        </div>
        <Button onClick={save} disabled={saving} className="h-11 w-full rounded-full bg-emerald-500 text-[13.5px] font-semibold text-white hover:bg-emerald-600">
          {saving ? "Saving…" : entry ? "Update today" : "Save today"}
        </Button>
      </GlassCard>

      <div className="space-y-2">
        <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">Recent days</p>
        {logs.length === 0 && <p className="text-[12px] text-slate-500">No entries yet.</p>}
        {logs.slice(0, 10).map((log) => (
          <div key={log.id} className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-3 ring-1 ring-slate-900/5">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-slate-800">{formatDate(log.log_date)}</p>
              <p className="text-[11px] text-slate-500">
                {log.meals_completed ?? 0}/{log.meals_planned ?? plannedMeals} meals · {log.water_l ?? 0}L water
              </p>
            </div>
            <span className="shrink-0 text-[12px] font-semibold text-emerald-600">{log.weight ? `${log.weight} kg` : "—"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_authed/_app/diet/log")({
  head: () => ({ meta: [{ title: "Daily nutrition — VITALIQ AI" }] }),
  component: LogPage,
});

function LogPage() {
  const { user, isLoadingAuth } = useAuth();
  if (isLoadingAuth || !user) return <LoadingBlock />;
  return <NutritionLog user={user} />;
}