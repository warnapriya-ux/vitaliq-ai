import { useState } from "react";
import { Image } from "@/components/ui/image";
import { Loader2, Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { uploadPublic } from "@/lib/files";

const FIELD =
  "mt-1 h-9 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[12px] text-white placeholder:text-white/25 focus:border-cyan-400/50 focus:outline-none";
const LABEL = "text-[10px] uppercase tracking-[0.14em] text-white/45";

function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-left"
    >
      <span>
        <span className="block text-[12px] font-semibold text-white">{label}</span>
        <span className="block text-[10.5px] text-white/40">{hint}</span>
      </span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-emerald-400" : "bg-white/15"}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${checked ? "left-[18px]" : "left-0.5"}`}
        />
      </span>
    </button>
  );
}

export default function PaymentConfigForm({ settings, onSave, saving }) {
  const [draft, setDraft] = useState({
    bank_enabled: true,
    bank_name: "",
    bank_account_name: "",
    bank_account_number: "",
    bank_branch: "",
    bank_instructions: "",
    qr_enabled: true,
    qr_merchant_name: "",
    qr_image_url: "",
    qr_instructions: "",
    card_enabled: false,
    card_gateway: "stripe",
    card_mode: "sandbox",
    card_merchant_id: "",
    card_public_key: "",
    card_instructions: "",
    ...(settings ?? {}),
  });
  const [uploading, setUploading] = useState(false);

  const set = (key) => (event) => setDraft((current) => ({ ...current, [key]: event.target.value }));
  const flag = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }));

  async function pickQr(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPublic(file);
      setDraft((current) => ({ ...current, qr_image_url: url }));
      toast.success("QR image uploaded.");
    } catch (error) {
      console.error(error);
      toast.error("Could not upload the QR image.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <Toggle
          checked={draft.bank_enabled !== false}
          onChange={flag("bank_enabled")}
          label="Bank transfer"
          hint="Members see these account details at checkout"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Bank name</span>
            <input className={FIELD} value={draft.bank_name ?? ""} onChange={set("bank_name")} placeholder="Pan Asia Bank" />
          </label>
          <label className="block">
            <span className={LABEL}>Account holder</span>
            <input className={FIELD} value={draft.bank_account_name ?? ""} onChange={set("bank_account_name")} />
          </label>
          <label className="block">
            <span className={LABEL}>Account number</span>
            <input className={FIELD} value={draft.bank_account_number ?? ""} onChange={set("bank_account_number")} />
          </label>
          <label className="block">
            <span className={LABEL}>Branch</span>
            <input className={FIELD} value={draft.bank_branch ?? ""} onChange={set("bank_branch")} />
          </label>
          <label className="block sm:col-span-2">
            <span className={LABEL}>Payment instructions</span>
            <textarea
              rows={3}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] text-white placeholder:text-white/25 focus:border-cyan-400/50 focus:outline-none"
              value={draft.bank_instructions ?? ""}
              onChange={set("bank_instructions")}
              placeholder="Quote your reference in the transfer description, then upload the slip."
            />
          </label>
        </div>
      </section>

      <section className="space-y-3 border-t border-white/10 pt-4">
        <Toggle
          checked={draft.qr_enabled !== false}
          onChange={flag("qr_enabled")}
          label="Pan Asia Bank merchant LankaQR"
          hint="Members scan this QR and submit the confirmation"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Merchant name</span>
            <input className={FIELD} value={draft.qr_merchant_name ?? ""} onChange={set("qr_merchant_name")} />
          </label>
          <label className="block">
            <span className={LABEL}>Merchant QR image</span>
            <span className="mt-1 flex items-center gap-2">
              <span className="flex h-9 flex-1 items-center gap-2 truncate rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-3 text-[11px] text-white/40">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                {draft.qr_image_url ? "QR image set" : "Upload the official QR"}
              </span>
              <input type="file" accept="image/*" className="hidden" id="qr-upload" onChange={pickQr} />
              <label
                htmlFor="qr-upload"
                className="cursor-pointer rounded-xl bg-white/10 px-3 py-2 text-[11px] font-semibold text-white"
              >
                Choose
              </label>
            </span>
          </label>
          {draft.qr_image_url && (
            <div className="sm:col-span-2">
              <Image
                src={draft.qr_image_url}
                alt="Merchant LankaQR"
                fittingType="fit"
                className="h-32 w-32 rounded-xl bg-white object-contain p-1"
              />
            </div>
          )}
          <label className="block sm:col-span-2">
            <span className={LABEL}>Merchant instructions</span>
            <textarea
              rows={2}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] text-white placeholder:text-white/25 focus:border-cyan-400/50 focus:outline-none"
              value={draft.qr_instructions ?? ""}
              onChange={set("qr_instructions")}
            />
          </label>
        </div>
      </section>

      <section className="space-y-3 border-t border-white/10 pt-4">
        <Toggle
          checked={draft.card_enabled === true}
          onChange={flag("card_enabled")}
          label="Card payment"
          hint="Needs an authorised gateway with server-side verification"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Gateway</span>
            <select className={FIELD} value={draft.card_gateway ?? "stripe"} onChange={set("card_gateway")}>
              <option value="stripe">Stripe</option>
              <option value="payhere">PayHere</option>
              <option value="other">Other gateway</option>
            </select>
          </label>
          <label className="block">
            <span className={LABEL}>Mode</span>
            <select className={FIELD} value={draft.card_mode ?? "sandbox"} onChange={set("card_mode")}>
              <option value="sandbox">Sandbox</option>
              <option value="production">Production</option>
            </select>
          </label>
          <label className="block">
            <span className={LABEL}>Merchant / account id</span>
            <input className={FIELD} value={draft.card_merchant_id ?? ""} onChange={set("card_merchant_id")} />
          </label>
          <label className="block">
            <span className={LABEL}>Publishable key</span>
            <input className={FIELD} value={draft.card_public_key ?? ""} onChange={set("card_public_key")} />
          </label>
          <label className="block sm:col-span-2">
            <span className={LABEL}>Checkout instructions</span>
            <textarea
              rows={2}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] text-white placeholder:text-white/25 focus:border-cyan-400/50 focus:outline-none"
              value={draft.card_instructions ?? ""}
              onChange={set("card_instructions")}
            />
          </label>
        </div>
        <p className="rounded-xl bg-amber-400/10 px-3 py-2 text-[11px] leading-relaxed text-amber-200/80">
          Secret keys are never entered here. Store them in the dashboard Secrets page and read them only in server
          code. Card checkout stays off until a gateway is connected and verified.
        </p>
      </section>

      <button
        type="button"
        onClick={() => onSave(draft)}
        disabled={saving}
        className="flex h-9 items-center justify-center gap-2 rounded-full bg-cyan-400 px-4 text-[11px] font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save payment settings
      </button>
    </div>
  );
}