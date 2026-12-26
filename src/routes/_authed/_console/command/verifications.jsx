import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import Panel from "@/components/console/Panel";
import VerificationRow from "@/components/console/VerificationRow";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import { formatDate } from "@/lib/health";
import { listPaymentRequests, verifyPayment } from "@/lib/payments-fns";

export const Route = createFileRoute("/_authed/_console/command/verifications")({
  head: () => ({ meta: [{ title: "VITALIQ Command — Payment verification" }] }),
  component: VerificationsPage,
});

const FILTERS = ["awaiting_verification", "pending_payment", "approved", "rejected"];

function VerificationsPage() {
  const [requests, setRequests] = useState([]);
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("awaiting_verification");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const data = await listPaymentRequests();
    setRequests(data.requests ?? []);
    setEvents(data.events ?? []);
  }, []);

  useEffect(() => {
    load().catch((error) => console.error(error));
  }, [load]);

  async function verify(request, action, note) {
    setBusy(true);
    try {
      const result = await verifyPayment({ data: { requestId: request.id, action, note } });
      await load();
      toast.success(
        action === "approve"
          ? result.already
            ? "Already approved"
            : `Approved — ${request.plan_name || request.plan} is now active`
          : "Payment rejected",
      );
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Could not update this payment.");
    } finally {
      setBusy(false);
    }
  }

  const awaiting = requests.filter((row) => row.status === "awaiting_verification");
  const visible = filter === "awaiting_verification" ? awaiting : requests.filter((row) => row.status === filter);

  return (
    <div className="space-y-5">
      <div className="lg:hidden">
        <SubPageHeader subtitle="Super admin" title="Payment verification" to="/command" />
      </div>
      <header>
        <p className="text-[12px] uppercase tracking-[0.24em] text-white/60">Super admin</p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold text-white">Payment verification</h1>
        <p className="mt-1 text-xs text-white/40">
          {awaiting.length} payment{awaiting.length === 1 ? "" : "s"} waiting. A plan activates only after approval.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={`h-8 rounded-full px-3 text-[11px] font-semibold capitalize transition ${
              filter === option ? "bg-cyan-400 text-slate-950" : "border border-white/15 text-white/60 hover:bg-white/5"
            }`}
          >
            {option.replace(/_/g, " ")}
            {option === "awaiting_verification" && awaiting.length > 0 ? ` (${awaiting.length})` : ""}
          </button>
        ))}
      </div>

      <Panel title="Payment requests" subtitle="Customer, plan, evidence and decision in one place">
        <div className="space-y-2">
          {visible.map((request) => (
            <VerificationRow key={request.id} request={request} onVerify={verify} busy={busy} />
          ))}
          {visible.length === 0 && <p className="text-xs text-white/35">Nothing in this list right now.</p>}
        </div>
      </Panel>

      <Panel title="Audit trail" subtitle="Every payment event, who did it and when">
        <div className="space-y-1.5">
          {events.map((event) => (
            <div key={event.id} className="rounded-xl bg-white/[0.03] px-3 py-2">
              <p className="text-[12px] text-white/75">
                <span className="font-semibold capitalize text-white">{event.action.replace(/_/g, " ")}</span>
                {event.reference ? ` · ${event.reference}` : ""}
                {event.detail ? ` · ${event.detail}` : ""}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-white/30">
                {event.actor_email || "system"} · {formatDate(event.at)}
              </p>
            </div>
          ))}
          {events.length === 0 && <p className="text-xs text-white/35">No payment events yet.</p>}
        </div>
      </Panel>
    </div>
  );
}