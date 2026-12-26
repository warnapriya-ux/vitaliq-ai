import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, CircleHelp, LogOut, Map, PersonStanding, Settings2, Stethoscope, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageTitle from "@/components/vitaliq/PageTitle";
import GlassCard from "@/components/vitaliq/GlassCard";
import PullToRefresh from "@/components/vitaliq/PullToRefresh";
import ProfileForm from "@/components/vitaliq/ProfileForm";
import PhoneNumberCard from "@/components/vitaliq/PhoneNumberCard";
import MeasurementDialog from "@/components/vitaliq/MeasurementDialog";
import DeleteAccountDialog from "@/components/vitaliq/DeleteAccountDialog";
import StatGrid from "@/components/vitaliq/ui/StatGrid";
import SectionTitle from "@/components/vitaliq/ui/SectionTitle";
import { useVitaliq } from "@/hooks/useVitaliq";
import { useAuth } from "@/lib/AuthContext";
import { bmi, bmiLabel, formatDate } from "@/lib/health";

export const Route = createFileRoute("/_authed/_app/profile")({
  head: () => ({ meta: [{ title: "VITALIQ AI — Profile" }] }),
  component: ProfilePage,
});

const EXPLORE = [
  { to: "/trainer", label: "AI personal trainer", icon: PersonStanding },
  { to: "/insights", label: "Progress insights", icon: TrendingUp },
  { to: "/journey", label: "Your journey", icon: Map },
  { to: "/help", label: "Help centre & user guide", icon: CircleHelp },
];

function LinkRow({ to, label, icon: Icon }) {
  return (
    <Link
      to={to}
      className="flex min-h-[46px] items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.99]"
    >
      <span className="flex items-center gap-2.5">
        <Icon className="h-4 w-4 text-slate-400" />
        {label}
      </span>
      <ChevronRight className="h-4 w-4 text-slate-300" />
    </Link>
  );
}

function ProfilePage() {
  const { profile, measurements, subscription, user, reload } = useVitaliq();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [consultations, setConsultations] = useState([]);

  useEffect(() => {
    base44.entities.Consultation.list({ sort: "-created_date", limit: 5 })
      .then((page) => setConsultations(page.items ?? []))
      .catch(() => {});
  }, []);

  async function save(values) {
    setSaving(true);
    try {
      const payload = { ...values, email: user?.email };
      if (profile) await base44.entities.HealthProfile.update(profile.id, payload);
      else await base44.entities.HealthProfile.create(payload);
      await reload();
      toast.success("Profile updated");
    } catch (error) {
      console.error(error);
      toast.error("Could not save your profile.");
      throw error;
    } finally {
      setSaving(false);
    }
  }

  const latest = measurements[measurements.length - 1];
  const index = bmi(latest?.weight ?? profile?.current_weight, profile?.height_cm);
  const programme =
    profile?.program === "men" ? "Men's" : profile?.program === "women" ? "Women's" : "General";

  return (
    <PullToRefresh onRefresh={reload} light>
      <div className="space-y-5">
        <PageTitle eyebrow="Your account" title="Profile" />

        <GlassCard className="flex items-center gap-3.5">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 font-heading text-[19px] font-bold text-white">
            {(profile?.display_name || user?.full_name || "V").charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-[15px] font-bold text-slate-900">
              {profile?.display_name || user?.full_name}
            </p>
            <p className="truncate text-[11.5px] text-slate-500">{user?.email}</p>
            <p className="mt-1 text-[11.5px] text-emerald-600">
              {programme} programme · BMI {index ?? "—"} ({bmiLabel(index)})
            </p>
          </div>
        </GlassCard>

        <StatGrid
          columns={3}
          stats={[
            { label: "Weight", value: latest?.weight ?? profile?.current_weight ?? "—", hint: "kg" },
            { label: "Target", value: profile?.target_weight ?? "—", hint: "kg" },
            { label: "Plan", value: subscription?.plan || "free", tone: "capitalize" },
          ]}
        />

        <PhoneNumberCard />

        <GlassCard>
          <div className="flex items-center justify-between gap-3">
            <p className="font-heading text-[15px] font-bold text-slate-900">Measurements</p>
            <MeasurementDialog profile={profile} onSaved={reload} />
          </div>
          <div className="mt-3 space-y-1.5">
            {measurements.length === 0 && <p className="text-[12px] text-slate-500">No measurements yet.</p>}
            {[...measurements].reverse().slice(0, 5).map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 px-3 py-2.5 text-[11.5px]">
                <span className="text-slate-500">{formatDate(m.measured_on)}</span>
                <span className="truncate font-medium text-slate-700">
                  {m.weight ?? "—"} kg · {m.waist ?? "—"} cm waist · {m.body_fat ?? "—"}% fat
                </span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="bg-gradient-to-br from-orange-50 via-white to-white ring-orange-100">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-orange-600">Subscription</p>
              <p className="mt-1 font-heading text-[16px] font-bold capitalize text-slate-900">
                {subscription?.plan || "free"} plan
              </p>
              <p className="text-[11.5px] text-slate-500">
                {subscription ? `${subscription.status} · renews ${formatDate(subscription.renews_on)}` : "No active subscription"}
              </p>
            </div>
            <Link
              to="/plans"
              className="inline-flex h-9 shrink-0 items-center rounded-full bg-emerald-500 px-4 text-[12px] font-semibold text-white shadow-sm"
            >
              Manage
            </Link>
          </div>
        </GlassCard>

        <GlassCard>
          <p className="flex items-center gap-1.5 font-heading text-[15px] font-bold text-slate-900">
            <Stethoscope className="h-4 w-4 text-emerald-600" /> Professional support
          </p>
          <div className="mt-3 space-y-1.5">
            {consultations.length === 0 && <p className="text-[12px] text-slate-500">No consultations requested yet.</p>}
            {consultations.map((c) => (
              <div key={c.id} className="rounded-2xl bg-slate-50 px-3 py-2.5 text-[11.5px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-slate-800">{c.topic}</span>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-600 ring-1 ring-emerald-100">
                    {c.status}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-500">
                  {c.professional_name || "Awaiting assignment"}
                  {c.scheduled_for ? ` · ${formatDate(c.scheduled_for)}` : ""}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>

        <section>
          <SectionTitle>Health profile</SectionTitle>
          <GlassCard>
            <ProfileForm initial={profile ?? {}} onSubmit={save} saving={saving} />
          </GlassCard>
        </section>

        <section>
          <SectionTitle>Explore</SectionTitle>
          <GlassCard className="space-y-0.5 p-2">
            {EXPLORE.map((item) => (
              <LinkRow key={item.to} {...item} />
            ))}
          </GlassCard>
        </section>

        <section>
          <SectionTitle>Portals</SectionTitle>
          <GlassCard className="space-y-0.5 p-2">
            <LinkRow to="/pro" label="Professional portal" icon={Stethoscope} />
            {user?.role === "admin" && <LinkRow to="/command" label="VITALIQ Command" icon={Settings2} />}
          </GlassCard>
        </section>

        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate({ to: "/login" });
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-[12.5px] font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-900"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>

        <DeleteAccountDialog />
      </div>
    </PullToRefresh>
  );
}