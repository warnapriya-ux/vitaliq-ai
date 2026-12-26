import { useState } from "react";
import { Check, FileText, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import StatusPill, { statusTone } from "@/components/console/StatusPill";
import { signUri } from "@/lib/files";
import { formatDate } from "@/lib/health";

const METHOD_LABEL = { bank_transfer: "Bank transfer", lankaqr: "LankaQR", card: "Card", free: "Free plan" };

export default function VerificationRow({ request, onVerify, busy }) {
  const [note, setNote] = useState(request.admin_note || "");
  const [opening, setOpening] = useState(false);
  const actionable = request.status === "awaiting_verification";

  async function viewReceipt() {
    if (!request.receipt_uri) {
      toast.error("No receipt attached.");
      return;
    }
    setOpening(true);
    try {
      const url = await signUri(request.receipt_uri);
      if (url) window.open(url, "_blank", "noopener");
      else toast.error("Could not open the receipt.");
    } finally {
      setOpening(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold text-white">{request.user_name || request.user_email}</p>
          <p className="text-[11px] text-white/45">{request.user_email}</p>
        </div>
        <StatusPill tone={statusTone(request.status)}>{request.status.replace(/_/g, " ")}</StatusPill>
      </div>

      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-[11.5px] sm:grid-cols-2">
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Plan</dt>
          <dd className="text-white/80">{request.plan_name || request.plan}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Cycle</dt>
          <dd className="capitalize text-white/80">{String(request.billing_cycle || "").replace(/_/g, " ")}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Amount</dt>
          <dd className="text-white/80">
            {request.currency} {request.amount}
            {request.paid_amount && Number(request.paid_amount) !== Number(request.amount)
              ? ` (paid ${request.paid_amount})`
              : ""}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Method</dt>
          <dd className="text-white/80">{METHOD_LABEL[request.method] || request.method}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Reference</dt>
          <dd className="text-white/80">{request.reference}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Transaction</dt>
          <dd className="text-white/80">{request.transaction_reference || "—"}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Payment date</dt>
          <dd className="text-white/80">{request.payment_date ? formatDate(request.payment_date) : "—"}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-white/40">Submitted</dt>
          <dd className="text-white/80">{formatDate(request.created_date)}</dd>
        </div>
      </dl>

      {request.notes && <p className="mt-2 rounded-xl bg-white/[0.04] px-3 py-2 text-[11px] text-white/60">{request.notes}</p>}
      {request.admin_note && (
        <p className="mt-1 rounded-xl bg-cyan-400/10 px-3 py-2 text-[11px] text-cyan-200/80">
          Admin note: {request.admin_note}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={viewReceipt}
          disabled={!request.receipt_uri || opening}
          className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 text-[11px] font-semibold text-white/70 disabled:opacity-40"
        >
          {opening ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileText className="h-3 w-3" />} View receipt
        </button>

        {actionable && (
          <>
            <input
              className="h-8 min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-3 text-[11px] text-white placeholder:text-white/25 focus:border-cyan-400/50 focus:outline-none"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Verification note"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => onVerify(request, "approve", note)}
              className="flex h-8 items-center gap-1.5 rounded-full bg-emerald-400 px-3 text-[11px] font-semibold text-slate-950 disabled:opacity-60"
            >
              <Check className="h-3 w-3" /> Approve
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onVerify(request, "reject", note)}
              className="flex h-8 items-center gap-1.5 rounded-full bg-rose-500/15 px-3 text-[11px] font-semibold text-rose-300 disabled:opacity-60"
            >
              <X className="h-3 w-3" /> Reject
            </button>
          </>
        )}
      </div>
    </div>
  );
}