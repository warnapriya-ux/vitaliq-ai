import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const USER_ENTITIES = [
  "HealthProfile",
  "Measurement",
  "DailyLog",
  "Plan",
  "Subscription",
  "Payment",
  "CoachMessage",
  "Consultation",
  "TrainerSession",
];

async function purgeUserData(userId) {
  for (const name of USER_ENTITIES) {
    await base44.entities[name].deleteMany({ created_by_id: userId });
  }
}

export default function DeleteAccountDialog() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!user?.id) return;
    setBusy(true);
    try {
      await purgeUserData(user.id);
      await logout();
      navigate({ to: "/login" });
    } catch (error) {
      console.error(error);
      toast.error("We could not delete your data. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-[12px] font-semibold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete account
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[360px] rounded-2xl border-slate-200 bg-white">
        <DialogHeader>
          <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">Delete your account?</DialogTitle>
          <DialogDescription className="text-[12px] leading-relaxed text-slate-500">
            This clears your profile, measurements, daily logs, plans, coaching messages, consultations and training sessions, then signs you out. It cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={busy}
            className="rounded-full bg-slate-100 px-4 py-2.5 text-[12px] font-semibold text-slate-600 disabled:opacity-50"
          >
            Keep my account
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="flex items-center justify-center gap-2 rounded-full bg-rose-600 px-4 py-2.5 text-[12px] font-semibold text-white disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Delete everything"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}