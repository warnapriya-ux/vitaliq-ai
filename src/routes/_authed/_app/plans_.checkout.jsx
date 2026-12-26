import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";
import MethodPicker from "@/components/checkout/MethodPicker";
import PaymentDetails from "@/components/checkout/PaymentDetails";
import EvidenceForm from "@/components/checkout/EvidenceForm";
import { PLAN_TIERS } from "@/lib/health";
import { CYCLES, quoteFor } from "@/lib/pricing";
import { createSubscriptionRequest, getPaymentSettings, submitPaymentEvidence } from "@/lib/payments-fns";
import { createCardCheckout } from "@/lib/card-fns";

export const Route = createFileRoute("/_authed/_app/plans_/checkout")({
  head: () => ({ meta: [{ title: "VITALIQ AI — Checkout" }] }),
  validateSearch: (search) => ({ plan: search.plan, cycle: search.cycle, session_id: search.session_id }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { plan: planId, cycle: cycleParam, session_id: sessionId } = Route.useSearch();
  const cycle = CYCLES.some((entry) => entry.id === cycleParam) ? cycleParam : "monthly";

  const [price, setPrice] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState("review");
  const [method, setMethod] = useState("");
  const [request, setRequest] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      base44.entities.PlanPrice.filter({ plan: planId }, { limit: 1 }).then((page) => page.items?.[0] ?? null),
      getPaymentSettings(),
    ])
      .then(([row, config]) => {
        setPrice(row);
        setSettings(config);
        setMethod(config?.bank_enabled === false ? (config?.qr_enabled === false ? "card" : "lankaqr") : "bank_transfer");
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, [planId]);

  const tier = PLAN_TIERS.find((entry) => entry.id === planId) ?? null;
  const quote = price ? quoteFor(price, tier, cycle) : null;

  async function startPayment() {
    if (!method) {
      toast.error("Choose how you would like to pay.");
      return;
    }
    setBusy(true);
    try {
      const result = await createSubscriptionRequest({ data: { plan: planId, cycle, method } });
      setRequest(result.request);
      setStep("pay");
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Could not start this payment.");
    } finally {
      setBusy(false);
    }
  }

  // Stripe Checkout is a top-level page: open it from the click in a framed
  // preview, otherwise navigate this tab.
  async function startCardPayment() {
    const framed = window.self !== window.top;
    const tab = framed ? window.open("", "_blank") : null;
    if (framed && !tab) {
      toast.error("Allow popups to continue to card checkout.");
      return;
    }
    if (tab) tab.opener = null;
    setBusy(true);
    try {
      const { url } = await createCardCheckout({ data: { plan: planId, cycle } });
      if (tab) tab.location.replace(url);
      else window.location.assign(url);
    } catch (error) {
      tab?.close();
      console.error(error);
      toast.error(error?.message || "Could not start card checkout.");
    } finally {
      setBusy(false);
    }
  }

  async function sendEvidence(evidence) {
    setBusy(true);
    try {
      await submitPaymentEvidence({ data: { requestId: request.id, ...evidence } });
      setStep("done");
      toast.success("Payment submitted for verification.");
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Could not submit this payment.");
    } finally {
      setBusy(false);
    }
  }

  if (sessionId) {
    return (
      <div className="space-y-4">
        <SubPageHeader subtitle="Checkout" title="Payment received" to="/plans" />
        <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-slate-900/5">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <p className="mt-3 font-heading text-[16px] font-bold text-slate-900">Confirming your payment</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">
            The gateway is confirming this transaction. Your plan activates automatically the moment it is verified.
          </p>
          <Link
            to="/plans"
            className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-emerald-500 px-5 text-[13px] font-semibold text-white"
          >
            Back to plans
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!price || price.status === "inactive") {
    return (
      <div className="space-y-4">
        <SubPageHeader subtitle="Checkout" title="Plan unavailable" to="/plans" />
        <p className="rounded-2xl bg-white p-4 text-[12.5px] text-slate-500 ring-1 ring-slate-900/5">
          This plan is no longer on sale. Please choose another plan.
        </p>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="space-y-4">
        <SubPageHeader subtitle="Checkout" title="Payment submitted" to="/plans" />
        <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-slate-900/5">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <p className="mt-3 font-heading text-[16px] font-bold text-slate-900">Pending verification</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">
            Reference <span className="font-semibold text-slate-800">{request.reference}</span>. Your{" "}
            {price.name} plan activates as soon as our team confirms the payment.
          </p>
          <Link
            to="/plans"
            className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-emerald-500 px-5 text-[13px] font-semibold text-white"
          >
            Back to plans
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      <SubPageHeader subtitle="Checkout" title={price.name} to="/plans" />
      <CheckoutSummary price={price} quote={quote} cycle={cycle} />

      {step === "review" && (
        <button
          type="button"
          onClick={() => setStep("method")}
          className="flex h-11 w-full items-center justify-center rounded-full bg-emerald-500 text-[13px] font-semibold text-white shadow-sm hover:bg-emerald-600"
        >
          Continue to payment
        </button>
      )}

      {step === "method" && (
        <>
          <p className="px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Payment method</p>
          <MethodPicker settings={settings} value={method} onChange={setMethod} />
          <button
            type="button"
            onClick={method === "card" ? startCardPayment : startPayment}
            disabled={busy}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-500 text-[13px] font-semibold text-white shadow-sm hover:bg-emerald-600 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {method === "card"
              ? "Pay securely by card"
              : `Continue with ${method === "lankaqr" ? "LankaQR" : "bank transfer"}`}
          </button>
          {method === "card" && (
            <p className="px-1 text-[11px] leading-relaxed text-slate-400">
              You will be taken to the gateway's secure page. Card details are never stored by VITALIQ.
            </p>
          )}
        </>
      )}

      {step === "pay" && (
        <>
          <PaymentDetails method={method} settings={settings} reference={request.reference} />
          <EvidenceForm request={request} onSubmit={sendEvidence} busy={busy} />
        </>
      )}
    </div>
  );
}