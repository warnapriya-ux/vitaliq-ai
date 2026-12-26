import { useState } from "react";
import { Loader2, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { uploadPrivate } from "@/lib/files";

const FIELD =
  "mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none";
const LABEL = "text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400";

export default function EvidenceForm({ request, onSubmit, busy }) {
  const [reference, setReference] = useState(request?.transaction_reference || "");
  const [date, setDate] = useState(request?.payment_date || new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState(request?.paid_amount ?? request?.amount ?? 0);
  const [notes, setNotes] = useState(request?.notes || "");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (String(reference).trim().length < 3) {
      toast.error("Enter the bank or QR transaction reference.");
      return;
    }
    setUploading(true);
    let receiptUri = "";
    try {
      if (file) receiptUri = await uploadPrivate(file);
    } catch (error) {
      console.error(error);
      toast.error("Could not upload the receipt.");
      setUploading(false);
      return;
    }
    setUploading(false);
    onSubmit({
      transactionReference: String(reference).trim(),
      paymentDate: date,
      paidAmount: Number(amount) || 0,
      receiptUri,
      notes: notes.trim(),
    });
  }

  const working = busy || uploading;

  return (
    <form onSubmit={submit} className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-slate-900/5">
      <p className="font-heading text-[13px] font-bold text-slate-900">Submit your payment</p>

      <label className="block">
        <span className={LABEL}>Transaction reference</span>
        <input className={FIELD} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="SLIP-123456" />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={LABEL}>Payment date</span>
          <input type="date" className={FIELD} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="block">
          <span className={LABEL}>Amount paid</span>
          <input
            type="number"
            min="0"
            step="0.01"
            className={FIELD}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
      </div>

      <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-[12px] text-slate-500">
        <Paperclip className="h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{file ? file.name : "Attach the receipt or screenshot"}</span>
        <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
          Choose
        </span>
      </label>

      <label className="block">
        <span className={LABEL}>Note (optional)</span>
        <textarea
          rows={2}
          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything we should know about this payment"
        />
      </label>

      <button
        type="submit"
        disabled={working}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-500 text-[13px] font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
      >
        {working && <Loader2 className="h-4 w-4 animate-spin" />} Submit for verification
      </button>
      <p className="text-[11px] leading-relaxed text-slate-400">
        Your plan activates only after our team verifies this payment.
      </p>
    </form>
  );
}