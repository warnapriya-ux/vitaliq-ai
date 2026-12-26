import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequest } from "@tanstack/react-start/server";
import { requireUser } from "@/lib/auth-middleware";
import { PLAN_TIERS } from "@/lib/health";
import { CYCLES, quoteFor } from "@/lib/pricing";
import { stripeCreate, stripeGet, toMinorUnits } from "@/lib/stripe.server";

const fail = (message, status = 400) => {
  throw Object.assign(new Error(message), { status });
};

const makeReference = () =>
  `VQ-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

const round = (value) => Math.round((Number(value) || 0) * 100) / 100;

// Starts a Stripe hosted checkout for a plan. The amount comes from PlanPrice on
// the server; the browser only names the plan and the cycle.
export const createCardCheckout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      plan: z.string().min(1).max(40),
      cycle: z.enum(["monthly", "quarterly", "six_month", "annual"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const origin = getRequest().headers.get("Base44-Api-Url");
    if (!origin) fail("Checkout is unavailable right now. Please try again.", 503);

    const service = context.getBase44().asServiceRole;

    const settings = (await service.entities.PaymentSettings.list({ sort: "-created_date", limit: 1 })).items?.[0];
    if (settings?.card_enabled !== true) fail("Card payment is not available yet.");

    const pricePage = await service.entities.PlanPrice.filter({ plan: data.plan }, { limit: 1 });
    const price = pricePage.items?.[0] ?? null;
    if (!price || price.status === "inactive") fail("That plan is not available right now.");

    const tier = PLAN_TIERS.find((entry) => entry.id === data.plan) ?? null;
    const quote = quoteFor(price, tier, data.cycle);
    if (quote.total <= 0) fail("A free plan is activated from the plans screen.");

    const currency = (price.currency || "USD").toUpperCase();
    const unitAmount = toMinorUnits(quote.total, currency);

    // Reuse the open card request for this plan and cycle.
    const open = await service.entities.SubscriptionRequest.filter(
      { user_email: context.user.email, plan: data.plan, billing_cycle: data.cycle, method: "card" },
      { sort: "-created_date", limit: 5 },
    );
    let request = (open.items ?? []).find((row) => row.status === "pending_payment") ?? null;
    let payment = null;

    if (request?.payment_id) {
      payment = await service.entities.Payment.get(request.payment_id).catch(() => null);
    }

    if (!request) {
      const reference = makeReference();
      payment = await service.entities.Payment.create({
        user_name: context.user.full_name,
        user_email: context.user.email,
        plan: data.plan,
        billing_cycle: data.cycle,
        amount: round(quote.total),
        currency,
        status: "pending",
        method: "Card",
        reference,
        paid_on: "",
      });
      request = await service.entities.SubscriptionRequest.create({
        user_name: context.user.full_name,
        user_email: context.user.email,
        user_id: context.user.id,
        plan: data.plan,
        plan_name: price.name || data.plan,
        track: price.track || "bundle",
        billing_cycle: data.cycle,
        amount: round(quote.total),
        currency,
        breakdown: `List ${quote.list} · total ${quote.total} (${data.cycle})`,
        method: "card",
        status: "pending_payment",
        reference,
        payment_id: payment.id,
      });
    }

    // An earlier session that is still open is reused instead of charging twice.
    if (payment?.gateway_reference) {
      const existing = await stripeGet(`/checkout/sessions/${payment.gateway_reference}`).catch(() => null);
      if (existing?.status === "open" && existing.url) return { url: existing.url, requestId: request.id };
    }

    const cycleLabel = CYCLES.find((entry) => entry.id === data.cycle)?.label ?? "Monthly";
    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("client_reference_id", request.id);
    params.set("customer_email", context.user.email);
    params.set("success_url", `${origin}/plans/checkout?session_id={CHECKOUT_SESSION_ID}&plan=${encodeURIComponent(data.plan)}&cycle=${data.cycle}`);
    params.set("cancel_url", `${origin}/plans`);
    params.set("metadata[request_id]", request.id);
    params.set("metadata[base44_app_id]", process.env.BASE44_APP_ID || "");
    params.set("payment_intent_data[metadata][request_id]", request.id);
    params.set("line_items[0][quantity]", "1");
    params.set("line_items[0][price_data][currency]", currency.toLowerCase());
    params.set("line_items[0][price_data][unit_amount]", String(unitAmount));
    params.set("line_items[0][price_data][product_data][name]", `${price.name} plan — ${cycleLabel}`);

    const session = await stripeCreate("/checkout/sessions", params, `checkout-${request.id}`);
    if (!session?.url) fail("The payment gateway did not return a checkout page.", 502);

    if (payment?.id) {
      await service.entities.Payment.update(payment.id, { gateway_reference: session.id }).catch(() => null);
    }

    await service.entities.PaymentEvent.create({
      actor_email: context.user.email,
      actor_name: context.user.full_name,
      action: "card_checkout_started",
      request_id: request.id,
      reference: request.reference,
      detail: `Session ${session.id}`,
      at: new Date().toISOString(),
    });

    return { url: session.url, requestId: request.id };
  });