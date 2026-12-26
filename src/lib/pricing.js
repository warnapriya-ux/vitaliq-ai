// The two product tracks a plan can be sold on. "bundle" covers both.
export const TRACKS = [
  { id: "fitness", label: "Fitness track", short: "Fitness" },
  { id: "nutrition", label: "Nutrition track", short: "Nutrition" },
  { id: "bundle", label: "Both tracks", short: "Both" },
];

export function trackLabel(trackId) {
  return TRACKS.find((track) => track.id === trackId)?.label ?? "Both tracks";
}

export const CYCLES = [
  { id: "monthly", label: "Monthly", months: 1 },
  { id: "quarterly", label: "Quarterly", months: 3 },
  { id: "six_month", label: "6 months", months: 6 },
  { id: "annual", label: "Annual", months: 12 },
];

export function monthsFor(cycleId) {
  return CYCLES.find((cycle) => cycle.id === cycleId)?.months ?? 1;
}

export function cycleNoun(cycleId) {
  return (
    { monthly: "per month", quarterly: "per 3 months", six_month: "per 6 months", annual: "per year" }[cycleId] ??
    "per month"
  );
}

export function addMonthsISO(months) {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// The list price for one cycle, from the row the super admin maintains.
export function amountFor(row, tier, cycleId) {
  const stored = Number(row?.[cycleId]);
  if (Number.isFinite(stored) && stored > 0) return stored;
  const monthly = Number(row?.monthly ?? tier?.price) || 0;
  const months = monthsFor(cycleId);
  if (months >= 12) return Math.round(monthly * 10 * 100) / 100;
  return Math.round(monthly * months * 100) / 100;
}

export function promoActive(row, today = new Date().toISOString().slice(0, 10)) {
  if (!row?.promo_price || Number(row.promo_price) <= 0) return false;
  if (row.promo_starts && today < row.promo_starts) return false;
  if (row.promo_ends && today > row.promo_ends) return false;
  return true;
}

// Everything a member pays for one cycle: list price, promotion, discount, setup fee and tax.
export function quoteFor(row, tier, cycleId) {
  const list = amountFor(row, tier, cycleId);
  const promotion = cycleId === "monthly" && promoActive(row) ? Number(row.promo_price) : null;
  const base = promotion ?? list;
  const discountPercent = Number(row?.discount_percent) || 0;
  const discount = Math.round(base * (discountPercent / 100) * 100) / 100;
  const setupFee = Number(row?.setup_fee) || 0;
  const taxPercent = Number(row?.tax_percent) || 0;
  const subtotal = Math.round((base - discount + setupFee) * 100) / 100;
  const tax = Math.round(subtotal * (taxPercent / 100) * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  return { list, base, promotion, discountPercent, discount, setupFee, taxPercent, tax, subtotal, total };
}

export function perMonth(amount, cycleId) {
  const months = monthsFor(cycleId);
  return Math.round(((Number(amount) || 0) / months) * 100) / 100;
}