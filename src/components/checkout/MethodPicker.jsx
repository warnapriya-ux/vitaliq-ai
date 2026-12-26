import { Building2, CreditCard, QrCode } from "lucide-react";

const METHODS = [
  {
    id: "bank_transfer",
    label: "Bank transfer",
    hint: "Transfer to our account and upload the receipt",
    icon: Building2,
    flag: "bank_enabled",
  },
  {
    id: "lankaqr",
    label: "LankaQR",
    hint: "Scan the merchant QR and upload the confirmation",
    icon: QrCode,
    flag: "qr_enabled",
  },
  {
    id: "card",
    label: "Card",
    hint: "Credit or debit card through the secure gateway",
    icon: CreditCard,
    flag: "card_enabled",
  },
];

export default function MethodPicker({ settings, value, onChange }) {
  return (
    <div className="space-y-2">
      {METHODS.map((method) => {
        // Card needs an explicitly enabled gateway; bank and QR default to on.
        const disabled =
          method.id === "card"
            ? settings?.card_enabled !== true
            : settings
              ? settings[method.flag] === false
              : false;
        const selected = value === method.id;
        return (
          <button
            key={method.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(method.id)}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
              disabled
                ? "bg-slate-50 text-slate-400 ring-1 ring-slate-100"
                : selected
                  ? "bg-emerald-50 ring-2 ring-emerald-400"
                  : "bg-white ring-1 ring-slate-900/5"
            }`}
          >
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                selected ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              <method.icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-slate-900">{method.label}</span>
              <span className="block text-[11px] text-slate-500">
                {disabled ? "Not available right now" : method.hint}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}