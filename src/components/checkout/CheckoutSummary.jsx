import { cycleNoun, perMonth } from "@/lib/pricing";

function money(amount, currency = "USD") {
  const value = Number(amount) || 0;
  const formatted = Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2);
  return currency === "USD" ? `$${formatted}` : `${formatted} ${currency}`;
}

export default function CheckoutSummary({ price, quote, cycle }) {
  const currency = price?.currency || "USD";
  const rows = [
    { label: `List price (${cycleNoun(cycle)})`, value: money(quote.list, currency) },
    quote.promotion !== null ? { label: "Promotional price", value: money(quote.promotion, currency) } : null,
    quote.discount > 0 ? { label: `Discount ${quote.discountPercent}%`, value: `- ${money(quote.discount, currency)}` } : null,
    quote.setupFee > 0 ? { label: "Setup fee", value: money(quote.setupFee, currency) } : null,
    quote.taxPercent > 0 ? { label: `Tax ${quote.taxPercent}%`, value: money(quote.tax, currency) } : null,
  ].filter(Boolean);

  return (
    <div className="rounded-3xl bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-[15px] font-bold text-slate-900">{price.name}</p>
          <p className="text-[11.5px] text-slate-500">
            {cycleNoun(cycle)}
            {quote.total > 0 ? ` · ${money(perMonth(quote.total, cycle), currency)}/mo` : ""}
          </p>
        </div>
        <p className="font-heading text-[20px] font-bold text-slate-900">{money(quote.total, currency)}</p>
      </div>

      <dl className="mt-3 space-y-1 border-t border-slate-100 pt-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 text-[11.5px]">
            <dt className="text-slate-500">{row.label}</dt>
            <dd className="font-medium text-slate-700">{row.value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 pt-1 text-[12.5px]">
          <dt className="font-semibold text-slate-900">Total due</dt>
          <dd className="font-heading font-bold text-emerald-600">{money(quote.total, currency)}</dd>
        </div>
      </dl>
    </div>
  );
}