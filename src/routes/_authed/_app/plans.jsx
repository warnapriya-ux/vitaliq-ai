import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Crown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import { useVitaliq } from "@/hooks/useVitaliq";
import { cancelMySubscription, requestSubscription } from "@/lib/billing-fns";
import { getMyRequests } from "@/lib/payments-fns";
import { PLAN_TIERS, formatDate } from "@/lib/health";
import { CYCLES, cycleNoun, perMonth, quoteFor, trackLabel } from "@/lib/pricing";

export const Route = createFileRoute("/_authed/_app/plans")({
  head: () => ({ meta: [{ title: "VITALIQ AI — Subscription plans" }] }),
  component: PlansPage,
});

function money(amount, currency = "USD") {
  const value = Number(amount) || 0;
  const formatted = Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2);
  return currency === "USD" ? `$${formatted}` : `${formatted} ${currency}`;
}

function PlansPage() {
  const { subscription, user, reload } = useVitaliq();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [plans, setPlans] = useState(null);
  const [payments, setPayments] = useState([]);
  const [cycle, setCycle] = useState("monthly");
  const [busy, setBusy] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  useEffect(() => {
    base44.entities.PlanPrice.list({ sort: "sort_order", limit: 50 })
      .then((page) => setPlans((page.items ?? []).filter((row) => row.status !== "inactive")))
      .catch((error) => {
        console.error(error);
        setPlans([]);
      });
  }, []);

  useEffect(() => {
    base44.entities.Payment.filter({ user_email: user?.email }, { sort: "-paid_on", limit: 6 })
      .then((page) => setPayments(page.items ?? []))
      .catch((error) => console.error(error));
    getMyRequests()
      .then((rows) => setRequests(rows ?? []))
      .catch((error) => console.error(error));
  }, [user?.email]);

  async function request(plan) {
    const quote = quoteFor(plan, PLAN_TIERS.find((tier) => tier.id === plan.plan) ?? null, cycle);
    // A paid plan goes to checkout: the request, the amount and the activation
    // are all handled on the server once payment is verified.
    if (quote.total > 0) {
      navigate({ to: "/plans/checkout", search: { plan: plan.plan, cycle } });
      return;
    }
    setBusy(plan.plan);
    try {
      await requestSubscription({ data: { plan: plan.plan, cycle } });
      await reload();
      toast.success("You are on the free plan.");
    } catch (error) {
      console.error(error);
      toast.error("Could not submit the subscription request.");
    } finally {
      setBusy("");
    }
  }

  async function cancelRenewal() {
    setCancelling(true);
    try {
      await cancelMySubscription();
      await reload();
      setConfirmingCancel(false);
      toast.success("Renewal cancelled. Your plan stays active until the period ends.");
    } catch (error) {
      console.error(error);
      toast.error("Could not cancel the renewal.");
    } finally {
      setCancelling(false);
    }
  }

  const openRequest =
    requests.find((row) => ["pending_payment", "awaiting_verification"].includes(row.status)) ?? null;
  const activePlan = subscription?.status === "active" ? subscription.plan : "free";
  const awaitingActivation = subscription?.status === "pending";
  const cycleLabel = CYCLES.find((option) => option.id === cycle)?.label ?? "Monthly";

  return (
    <div className="space-y-5">
      <SubPageHeader subtitle="Membership" title="Choose your programme" to="/profile" />
      <p className="text-[12.5px] leading-relaxed text-slate-500">
        Every plan includes the AI health advisor. Higher tiers add personalised plans and human professionals.
      </p>

      <div className="rounded-2xl bg-white p-1 ring-1 ring-slate-900/5 shadow-sm">
        <div className="grid grid-cols-4 gap-1">
          {CYCLES.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setCycle(option.id)}
              className={`rounded-xl py-2.5 text-[11.5px] font-semibold transition ${
                cycle === option.id ? "bg-emerald-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {openRequest && (
        <div className="rounded-2xl bg-amber-50 px-4 py-3 text-[12px] ring-1 ring-amber-200">
          <p className="font-semibold capitalize text-amber-900">
            {openRequest.plan_name || openRequest.plan} · {String(openRequest.status).replace(/_/g, " ")}
          </p>
          <p className="mt-0.5 leading-relaxed text-amber-800">
            Reference {openRequest.reference}.{" "}
            {openRequest.status === "pending_payment"
              ? "Finish your payment to activate this plan."
              : "We are verifying your payment. Your current plan stays active meanwhile."}
          </p>
        </div>
      )}

      {subscription && (
        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-[12px] ring-1 ring-slate-900/5">
          <p className="text-slate-600">
            Current plan: <span className="font-semibold capitalize text-slate-900">{activePlan}</span>
            {subscription.status === "active" && subscription.renews_on
              ? ` · renews ${formatDate(subscription.renews_on)}`
              : ""}
          </p>
          {(awaitingActivation || subscription.status === "expired" || subscription.status === "cancelled") && (
            <p className="mt-1 capitalize text-orange-600">
              {subscription.status === "pending"
                ? `Request sent on ${subscription.billing_cycle} billing · awaiting payment confirmation`
                : `Previous plan ${subscription.plan} is ${subscription.status}`}
            </p>
          )}

          {subscription.status === "active" && Number(subscription.amount) > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-slate-500">
                {money(subscription.amount, subscription.currency)} · {cycleNoun(subscription.billing_cycle)} ·{" "}
                {subscription.auto_renew === false ? "auto-renew off" : "auto-renew on"}
              </p>
              {subscription.auto_renew === false ? (
                <span className="text-[11px] font-semibold text-slate-400">
                  Ends {formatDate(subscription.renews_on)}
                </span>
              ) : confirmingCancel ? (
                <span className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={cancelRenewal}
                    disabled={cancelling}
                    className="rounded-full bg-rose-500 px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-60"
                  >
                    {cancelling ? "Cancelling…" : "Confirm"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingCancel(false)}
                    className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200"
                  >
                    Keep
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingCancel(true)}
                  className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200"
                >
                  Cancel renewal
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        {plans === null && (
          <>
            <div className="h-40 animate-pulse rounded-3xl bg-white/70" />
            <div className="h-40 animate-pulse rounded-3xl bg-white/70" />
          </>
        )}

        {plans?.length === 0 && (
          <p className="rounded-2xl bg-white p-4 text-[12px] text-slate-500 ring-1 ring-slate-100">
            Pricing is being updated. Please check back shortly.
          </p>
        )}

        {plans?.map((row) => {
          const tier = PLAN_TIERS.find((entry) => entry.id === row.plan) ?? null;
          const quote = quoteFor(row, tier, cycle);
          const currency = row.currency || "USD";
          const features = row.features?.length ? row.features : tier?.features ?? [];
          const active = activePlan === row.plan;
          const free = quote.total <= 0;
          const discounted = quote.discountPercent > 0 || quote.promotion !== null;
          const featured = row.plan === "premium" && !active;

          return (
            <div
              key={row.id}
              className={`rounded-3xl p-5 transition ${
                active
                  ? "bg-emerald-50 ring-2 ring-emerald-400"
                  : featured
                    ? "bg-white ring-1 ring-orange-200 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_34px_-24px_rgba(249,115,22,0.65)]"
                    : "bg-white ring-1 ring-slate-900/5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-[16px] font-bold text-slate-900">{row.name}</p>
                    {row.track && row.track !== "bundle" && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-slate-500">
                        {trackLabel(row.track)}
                      </span>
                    )}
                    {featured && (
                      <span className="flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-white">
                        <Crown className="h-2.5 w-2.5" /> Popular
                      </span>
                    )}
                    {discounted && (
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-emerald-700">
                        {quote.promotion !== null ? "Promo" : `${quote.discountPercent}% off`}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-slate-500">{row.description || tier?.tagline}</p>
                  {Number(row.trial_days) > 0 && (
                    <p className="mt-1 text-[11px] font-semibold text-emerald-600">{row.trial_days}-day free trial</p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-heading text-[22px] font-bold leading-none tracking-tight text-slate-900">
                    {money(quote.total, currency)}
                  </p>
                  <p className="mt-1 text-[10.5px] text-slate-400">{cycleNoun(cycle)}</p>
                  {discounted && quote.list > quote.total && (
                    <p className="text-[10px] text-slate-400 line-through">{money(quote.list, currency)}</p>
                  )}
                  {quote.total > 0 && (
                    <p className="text-[10px] text-slate-400">{money(perMonth(quote.total, cycle), currency)}/mo</p>
                  )}
                  {quote.taxPercent > 0 && (
                    <p className="text-[10px] text-slate-400">incl. {quote.taxPercent}% tax</p>
                  )}
                  {quote.setupFee > 0 && (
                    <p className="text-[10px] text-slate-400">+ {money(quote.setupFee, currency)} setup</p>
                  )}
                </div>
              </div>

              {features.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {features.slice(0, 6).map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-600">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> {feature}
                    </li>
                  ))}
                </ul>
              )}

              {(Number(row.ai_limit) > 0 || Number(row.workout_limit) > 0 || Number(row.max_devices) > 0) && (
                <p className="mt-3 text-[11px] text-slate-500">
                  {[
                    Number(row.ai_limit) > 0 ? `${row.ai_limit} AI actions / month` : null,
                    Number(row.workout_limit) > 0 ? `${row.workout_limit} workout plans` : null,
                    Number(row.max_devices) > 0 ? `${row.max_devices} devices` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}

              <button
                type="button"
                disabled={active || busy === row.plan || awaitingActivation}
                onClick={() => request(row)}
                className={`mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition active:scale-[0.99] ${
                  active || awaitingActivation
                    ? "bg-slate-100 text-slate-400"
                    : "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600"
                }`}
              >
                {busy === row.plan && <Loader2 className="h-4 w-4 animate-spin" />}
                {active
                  ? "Current plan"
                  : awaitingActivation
                    ? "Awaiting activation"
                    : free
                      ? "Switch to Free"
                      : `Choose ${cycleLabel} billing`}
              </button>
            </div>
          );
        })}
      </div>

      {payments.length > 0 && (
        <section>
          <h2 className="mb-2 font-heading text-[15px] font-bold text-slate-900">Billing history</h2>
          <div className="space-y-1.5">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2.5 shadow-sm ring-1 ring-slate-900/5"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold capitalize text-slate-900">{payment.plan} plan</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {formatDate(payment.paid_on)}
                    {payment.method ? ` · ${payment.method}` : ""}
                    {payment.reference ? ` · ${payment.reference}` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[12.5px] font-semibold text-slate-900">
                    {money(payment.amount, payment.currency)}
                  </p>
                  <p
                    className={`text-[10.5px] font-semibold capitalize ${
                      payment.status === "paid"
                        ? "text-emerald-600"
                        : payment.status === "refunded"
                          ? "text-slate-400"
                          : "text-orange-600"
                    }`}
                  >
                    {payment.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="px-1 text-[11px] leading-relaxed text-slate-400">
        Prices are set by the VITALIQ team and shown live here. Requests are confirmed once payment is verified, and
        your plan then runs for the chosen cycle. A lapsed renewal returns the account to Free.
      </p>
    </div>
  );
}