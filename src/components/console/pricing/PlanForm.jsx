import { TRACKS } from "@/lib/pricing";

const FIELD =
  "h-9 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[12px] text-white placeholder:text-white/25 focus:border-cyan-400/50 focus:outline-none";
const LABEL = "text-[10px] uppercase tracking-[0.14em] text-white/45";

const PRICE_FIELDS = [
  { key: "monthly", label: "Monthly" },
  { key: "quarterly", label: "Quarterly" },
  { key: "six_month", label: "6 months" },
  { key: "annual", label: "Annual" },
];

const CHARGE_FIELDS = [
  { key: "setup_fee", label: "Setup fee" },
  { key: "tax_percent", label: "Tax %" },
  { key: "trial_days", label: "Trial days" },
  { key: "discount_percent", label: "Discount %" },
];

const LIMIT_FIELDS = [
  { key: "ai_limit", label: "AI actions / month" },
  { key: "workout_limit", label: "Workout plans" },
  { key: "max_devices", label: "Max devices" },
];

export default function PlanForm({ draft, onChange, isNew }) {
  const text = (key) => (event) => onChange(key, event.target.value);
  const number = (key) => (event) => onChange(key, event.target.value === "" ? "" : Number(event.target.value));

  return (
    <div className="space-y-5">
      <section className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Plan name</span>
          <input className={`${FIELD} mt-1`} value={draft.name ?? ""} onChange={text("name")} placeholder="Premium" />
        </label>
        <label className="block">
          <span className={LABEL}>{isNew ? "Plan id" : "Plan id (fixed)"}</span>
          <input
            className={`${FIELD} mt-1 disabled:opacity-50`}
            value={draft.plan ?? ""}
            onChange={text("plan")}
            disabled={!isNew}
            placeholder="premium"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className={LABEL}>Description</span>
          <input
            className={`${FIELD} mt-1`}
            value={draft.description ?? ""}
            onChange={text("description")}
            placeholder="What this plan gives a member"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className={LABEL}>Track</span>
          <select className={`${FIELD} mt-1`} value={draft.track ?? "bundle"} onChange={text("track")}>
            {TRACKS.map((track) => (
              <option key={track.id} value={track.id}>
                {track.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section>
        <p className={LABEL}>Charges per cycle</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PRICE_FIELDS.map((field) => (
            <label key={field.key} className="block">
              <span className="text-[11px] text-white/50">{field.label}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                className={`${FIELD} mt-1`}
                value={draft[field.key] ?? ""}
                onChange={number(field.key)}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="block">
          <span className={LABEL}>Currency</span>
          <input className={`${FIELD} mt-1`} value={draft.currency ?? ""} onChange={text("currency")} placeholder="USD" />
        </label>
        {CHARGE_FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className={LABEL}>{field.label}</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className={`${FIELD} mt-1`}
              value={draft[field.key] ?? ""}
              onChange={number(field.key)}
            />
          </label>
        ))}
      </section>

      <section>
        <p className={LABEL}>Promotion</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-[11px] text-white/50">Promo monthly price</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className={`${FIELD} mt-1`}
              value={draft.promo_price ?? ""}
              onChange={number("promo_price")}
            />
          </label>
          <label className="block">
            <span className="text-[11px] text-white/50">Starts</span>
            <input type="date" className={`${FIELD} mt-1`} value={draft.promo_starts ?? ""} onChange={text("promo_starts")} />
          </label>
          <label className="block">
            <span className="text-[11px] text-white/50">Ends</span>
            <input type="date" className={`${FIELD} mt-1`} value={draft.promo_ends ?? ""} onChange={text("promo_ends")} />
          </label>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {LIMIT_FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className={LABEL}>{field.label}</span>
            <input
              type="number"
              min="0"
              className={`${FIELD} mt-1`}
              value={draft[field.key] ?? ""}
              onChange={number(field.key)}
            />
          </label>
        ))}
        <label className="block">
          <span className={LABEL}>Status</span>
          <select className={`${FIELD} mt-1`} value={draft.status ?? "active"} onChange={text("status")}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <label className="block">
          <span className={LABEL}>Sort order</span>
          <input type="number" className={`${FIELD} mt-1`} value={draft.sort_order ?? ""} onChange={number("sort_order")} />
        </label>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Nutrition features</span>
          <input
            className={`${FIELD} mt-1`}
            value={draft.nutrition_features ?? ""}
            onChange={text("nutrition_features")}
            placeholder="Personalised meal plans, macro targets"
          />
        </label>
        <label className="block">
          <span className={LABEL}>Features (one per line)</span>
          <textarea
            rows={5}
            className="mt-1 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] text-white placeholder:text-white/25 focus:border-cyan-400/50 focus:outline-none"
            value={(draft.features ?? []).join("\n")}
            onChange={(event) => onChange("features", event.target.value.split("\n").map((line) => line.trim()))}
            placeholder={"AI workout of the day\nDaily calorie targets"}
          />
        </label>
      </section>
    </div>
  );
}