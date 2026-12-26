import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Droplets, Flame, Footprints, Loader2, Moon } from "lucide-react";
import { toast } from "sonner";
import HomeTopBar from "@/components/vitaliq/home/HomeTopBar";
import WelcomeHero from "@/components/vitaliq/home/WelcomeHero";
import StatTiles from "@/components/vitaliq/home/StatTiles";
import GalleryBanner from "@/components/vitaliq/home/GalleryBanner";
import QuickAccess from "@/components/vitaliq/home/QuickAccess";
import PopularWorkouts from "@/components/vitaliq/home/PopularWorkouts";
import QuickLog from "@/components/vitaliq/dashboard/QuickLog";
import ProPortalLink from "@/components/vitaliq/dashboard/ProPortalLink";
import PullToRefresh from "@/components/vitaliq/PullToRefresh";
import { useVitaliq } from "@/hooks/useVitaliq";
import { ensurePersonalPlans } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/_app/")({
  head: () => ({ meta: [{ title: "VITALIQ AI — Today" }] }),
  component: Dashboard,
});

function sleepLabel(hours) {
  const minutes = Math.round(Number(hours || 0) * 60);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function Dashboard() {
  const { loading, profile, today, reload } = useVitaliq();
  const ensurePlans = useServerFn(ensurePersonalPlans);
  const [building, setBuilding] = useState(false);
  const requested = useRef(false);

  // A signed-in member always lands on a plan built from the exercise gallery.
  useEffect(() => {
    if (loading || !profile || requested.current) return;
    requested.current = true;
    setBuilding(true);
    ensurePlans()
      .then((result) => (result?.created?.length ? reload() : null))
      .catch((error) => {
        console.error(error);
        toast.error("Could not build your plan right now.");
      })
      .finally(() => setBuilding(false));
  }, [loading, profile, reload, ensurePlans]);

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-10 animate-pulse rounded-full bg-white/70" />
        <div className="h-[178px] animate-pulse rounded-[24px] bg-white/70" />
        <div className="h-20 animate-pulse rounded-2xl bg-white/70" />
        <div className="h-24 animate-pulse rounded-[24px] bg-white/70" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-4">
        <HomeTopBar />
        <div className="rounded-3xl bg-white p-5 text-center shadow-sm ring-1 ring-slate-900/5">
          <p className="font-heading text-[16px] font-bold text-slate-900">Let's build your programme</p>
          <p className="mt-1 text-[12px] leading-relaxed text-slate-500">
            Add your measurements and goals so VITALIQ can personalise everything.
          </p>
          <Link
            to="/onboarding"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-emerald-500 px-5 text-[13px] font-semibold text-white"
          >
            Start health assessment
          </Link>
        </div>
        <ProPortalLink />
      </div>
    );
  }

  const glasses = Math.min(8, Math.round(Number(today?.water_l ?? 0) / 0.25));
  const stats = [
    {
      label: "Steps",
      value: Number(today?.steps ?? 0).toLocaleString("en-US"),
      icon: Footprints,
      tone: "bg-emerald-50 text-emerald-600",
    },
    { label: "Glasses", value: `${glasses}/8`, icon: Droplets, tone: "bg-sky-50 text-sky-600" },
    { label: "Sleep", value: sleepLabel(today?.sleep_hours), icon: Moon, tone: "bg-violet-50 text-violet-600" },
    {
      label: "Calories",
      value: String(today?.calories_burned ?? today?.calories_in ?? 0),
      icon: Flame,
      tone: "bg-orange-50 text-orange-500",
    },
  ];

  return (
    <PullToRefresh onRefresh={reload} light>
      <div className="light-native space-y-4">
        <HomeTopBar name={profile.display_name || ""} />
        <WelcomeHero name={profile.display_name || "there"} />

        {building && (
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-100">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-600" />
            <p className="text-[12px] leading-relaxed text-slate-600">
              Your AI coach is building today's workout and meal plan.
            </p>
          </div>
        )}

        <StatTiles stats={stats} />
        <GalleryBanner />
        <QuickAccess />
        <PopularWorkouts />
        <QuickLog profile={profile} today={today} onSaved={reload} />
        <ProPortalLink />
      </div>
    </PullToRefresh>
  );
}