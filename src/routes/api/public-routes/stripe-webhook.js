import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";
import { todayISO } from "@/lib/health";
import { addMonthsISO, monthsFor } from "@/lib/pricing";
import { verifyStripeSignature } from "@/lib/stripe.server";

const HANDLED = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.expired",
  "payment_intent.payment_failed",
]);

const round = (value) => Math.round((Number(value) || 0) * 100) / 100;

async function logEvent(service, action, request, detail) {
  await service.entities.PaymentEvent
    .create({
      actor_email: "stripe-webhook",
      actor_name: "Stripe",
      action,
      request_id: request?.id ?? "",
      reference: request?.reference ?? "",
      detail: detail ?? "",
      at: new Date().toISOString(),
    })
    .catch(() => null);
}

// Only a signature-verified, paid session may activate a plan.
async function activate(service, request, detail) {
  const existing = await service.entities.Subscription.filter(
    { user_email: request.user_email },
    { sort: "-created_date", limit: 20 },
  );
  const actives = (existing.items ?? []).filter((row) => row.status === "active");
  if (actives.length) {
    await service.entities.Subscription.bulkUpdate(actives.map((row) => ({ id: row.id, status: "cancelled" })));
  }

  const subscription = await service.entities.Subscription.create({
    user_name: request.user_name,
    user_email: request.user_email,
    plan: request.plan,
    status: "active",
    billing_cycle: request.billing_cycle,
    amount: round(request.amount),
    currency: request.currency || "USD",
    started_on: todayISO(),
    renews_on: addMonthsISO(monthsFor(request.billing_cycle)),
    auto_renew: true,
  });

  if (request.payment_id) {
    await service.entities.Payment
      .update(request.payment_id, {
        status: "paid",
        paid_on: todayISO(),
        amount: round(request.amount),
        reviewed_by: "Stripe",
        reviewed_at: new Date().toISOString(),
      })
      .catch(() => null);
  }

  const updated = await service.entities.SubscriptionRequest.update(request.id, {
    status: "approved",
    activated_subscription_id: subscription.id,
    reviewed_by: "Stripe",
    reviewed_at: new Date().toISOString(),
    admin_note: detail || "",
  });

  await logEvent(service, "card_payment_confirmed", updated, detail || "");
  return updated;
}

export const Route = createFileRoute("/api/public-routes/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const payload = await request.text();
        const signature = request.headers.get("stripe-signature");
        const secret = secrets.get("STRIPE_WEBHOOK_SECRET");

        if (!(await verifyStripeSignature(payload, signature, secret))) {
          const reason = !secret ? "missing signing secret" : !signature ? "missing signature header" : "signature mismatch";
          console.error("stripe webhook rejected:", reason, "bytes", payload.length);
          return Response.json({ error: "Invalid signature", reason }, { status: 400 });
        }

        let event;
        try {
          event = JSON.parse(payload);
        } catch {
          return Response.json({ error: "Invalid payload" }, { status: 400 });
        }

        if (!HANDLED.has(event?.type)) return Response.json({ received: true, ignored: event?.type ?? "unknown" });

        const session = event.data?.object ?? {};
        // Base44's own self-test charge is not a customer order.
        if (session.metadata?.base44_test_checkout === "true") {
          return Response.json({ received: true, skipped: "test" });
        }

        const service = context.getBase44().asServiceRole;
        const requestId = session.metadata?.request_id || session.client_reference_id;
        if (!requestId) return Response.json({ received: true, skipped: "no request" });

        const subscriptionRequest = await service.entities.SubscriptionRequest.get(requestId).catch(() => null);
        if (!subscriptionRequest) return Response.json({ received: true, skipped: "unknown request" });

        if (event.type === "checkout.session.expired" || event.type === "payment_intent.payment_failed") {
          if (subscriptionRequest.status === "approved") return Response.json({ received: true, duplicate: true });
          if (subscriptionRequest.payment_id) {
            await service.entities.Payment
              .update(subscriptionRequest.payment_id, { status: "failed", reviewed_by: "Stripe" })
              .catch(() => null);
          }
          await service.entities.SubscriptionRequest
            .update(subscriptionRequest.id, { status: "pending_payment" })
            .catch(() => null);
          await logEvent(service, "card_payment_failed", subscriptionRequest, event.type);
          return Response.json({ received: true });
        }

        // Completed but not yet paid (for example a delayed method) must not activate.
        if (session.payment_status !== "paid") {
          await logEvent(service, "card_payment_unpaid", subscriptionRequest, session.payment_status || "unknown");
          return Response.json({ received: true, skipped: "unpaid" });
        }

        // Duplicate callbacks are acknowledged without activating twice.
        if (subscriptionRequest.status === "approved") {
          return Response.json({ received: true, duplicate: true });
        }

        const expected = round(subscriptionRequest.amount);
        const paid = round((Number(session.amount_total) || 0) / 100);
        const currency = String(session.currency || "").toUpperCase();
        if (currency !== String(subscriptionRequest.currency || "USD").toUpperCase() || Math.abs(paid - expected) > 0.01) {
          await logEvent(
            service,
            "card_amount_mismatch",
            subscriptionRequest,
            `expected ${expected} ${subscriptionRequest.currency}, got ${paid} ${currency}`,
          );
          return Response.json({ received: true, skipped: "amount mismatch" });
        }

        const updated = await activate(service, subscriptionRequest, `Stripe ${session.id || ""}`);
        return Response.json({ received: true, request: updated.id, status: updated.status });
      },
    },
  },
});