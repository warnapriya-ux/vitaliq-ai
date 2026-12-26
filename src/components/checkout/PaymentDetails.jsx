import { Image } from "@/components/ui/image";

const Row = ({ label, value }) => (
  <div className="flex items-start justify-between gap-3 text-[12px]">
    <span className="text-slate-500">{label}</span>
    <span className="max-w-[62%] text-right font-medium text-slate-800">{value || "—"}</span>
  </div>
);

export default function PaymentDetails({ method, settings, reference }) {
  if (method === "card") {
    return (
      <div className="rounded-2xl bg-white p-4 text-[12px] leading-relaxed text-slate-600 ring-1 ring-slate-900/5">
        {settings?.card_instructions ||
          "Card payments are being set up. Please use bank transfer or LankaQR for now."}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-900/5">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
          {method === "lankaqr" ? "Merchant" : "Bank account"}
        </p>
        {method === "bank_transfer" && !settings?.bank_name ? (
          <p className="mt-2 text-[12px] text-slate-500">
            Our bank details are being confirmed. Please contact support before transferring.
          </p>
        ) : method === "bank_transfer" ? (
          <div className="mt-2 space-y-1.5">
            <Row label="Bank" value={settings?.bank_name} />
            <Row label="Account holder" value={settings?.bank_account_name} />
            <Row label="Account number" value={settings?.bank_account_number} />
            <Row label="Branch" value={settings?.bank_branch} />
          </div>
        ) : (
          <div className="mt-2 space-y-3">
            <Row label="Merchant" value={settings?.qr_merchant_name} />
            {settings?.qr_image_url && (
              <Image
                src={settings.qr_image_url}
                alt="Merchant LankaQR"
                fittingType="fit"
                className="mx-auto h-44 w-44 rounded-xl bg-white object-contain ring-1 ring-slate-200"
              />
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">Your payment reference</p>
        <p className="mt-1 font-heading text-[16px] font-bold tracking-wide text-emerald-900">{reference}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-emerald-800">
          {method === "bank_transfer"
            ? settings?.bank_instructions || "Quote this reference in the transfer description."
            : settings?.qr_instructions || "Add this reference to the QR payment note."}
        </p>
      </div>
    </div>
  );
}