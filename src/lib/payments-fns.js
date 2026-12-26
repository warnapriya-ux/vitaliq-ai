import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { PLAN_TIERS, todayISO } from "@/lib/health";
import { addMonthsISO, monthsFor, quoteFor } from "@/lib/pricing";

// Every charge, activation and verification happens here. The browser never
// sends an amount and never marks a payment as paid.
const METHODS = ["bank_transfer", "lankaqr", "card"];

const METHOD_LABEL = {
  bank_transfer: "Bank transfer",
  lankaqr: "LankaQR",
  card: "Card",
  free: "Free plan",
};

const requireAdmin = (context) => {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Only a super admin can do this."), { status: 403 });
  }
};

const fail = (message, status = 400) => {
  throw Object.assign(new Error(message), { status });
};

const makeReference = () =>
  `VQ-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

const round = (value) => Math.round((Number(value) || 0) * 100) / 100;

const breakdownText = (quote) =>
  [
    `List ${quote.list}`,
    quote.promotion !== null ? `promotion ${quote.promotion}` : null,
    quote.discountPercent > 0 ? `discount ${quote.discountPercent}% (-${quote.discount})` : null,
    quote.setupFee > 0 ? `setup ${quote.setupFee}` : null,
    quote.taxPercent > 0 ? `tax ${quote.taxPercent}% (+${quote.tax})` : null,
    `total ${quote.total}`,
  ]
    .filter(Boolean)
    .join(" · ");

async function logEvent(service, context, action, request, detail) {
  await service.entities.PaymentEvent.create({
    actor_email: context.user.email,
    actor_name: context.user.full_name,
    action,
    request_id: request?.id ?? "",
    reference: request?.reference ?? "",
    detail: detail ?? "",
    at: new Date().toISOString(),
  });
}

async function priceFor(service, planId, cycle) {
  const page = await service.entities.PlanPrice.filter({ plan: planId }, { limit: 1 });
  const price = page.items?.[0] ?? null;
  if (!price || price.status === "inactive") fail("That plan is not available right now.");
  const tier = PLAN_TIERS.find((entry) => entry.id === planId) ?? null;
  const quote = quoteFor(price, tier, cycle);
  return { price, quote };
}

// Public payment details the checkout shows: never a secret.
export const getPaymentSettings = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .asServiceRole.entities.PaymentSettings.list({ sort: "-created_date", limit: 1 });
    return page.items?.[0] ?? null;
  });

export const savePaymentSettings = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      bank_enabled: z.boolean(),
      bank_name: z.string().max(120).optional(),
      bank_account_name: z.string().max(120).optional(),
      bank_account_number: z.string().max(60).optional(),
      bank_branch: z.string().max(120).optional(),
      bank_instructions: z.string().max(1000).optional(),
      qr_enabled: z.boolean(),
      qr_merchant_name: z.string().max(120).optional(),
      qr_image_url: z.string().max(600).optional(),
      qr_instructions: z.string().max(1000).optional(),
      card_enabled: z.boolean(),
      card_gateway: z.string().max(60).optional(),
      card_mode: z.enum(["sandbox", "production"]).optional(),
      card_merchant_id: z.string().max(120).optional(),
      card_public_key: z.string().max(300).optional(),
      card_instructions: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const service = context.getBase44().asServiceRole;
    const page = await service.entities.PaymentSettings.list({ sort: "-created_date", limit: 1 });
    const existing = page.items?.[0] ?? null;
    const payload = { ...data, card_mode: data.card_mode || "sandbox" };
    const saved = existing
      ? await service.entities.PaymentSettings.update(existing.id, payload)
      : await service.entities.PaymentSettings.create(payload);
    await service.entities.PaymentEvent.create({
      actor_email: context.user.email,
      actor_name: context.user.full_name,
      action: "payment_settings_saved",
      detail: `Bank ${data.bank_enabled ? "on" : "off"} · QR ${data.qr_enabled ? "on" : "off"} · Card ${
        data.card_enabled ? "on" : "off"
      }`,
      at: new Date().toISOString(),
    });
    return saved;
  });

// Creates a separate pending request and a pending payment. An existing active
// subscription is never touched here.
export const createSubscriptionRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      plan: z.string().min(1).max(40),
      cycle: z.enum(["monthly", "quarterly", "six_month", "annual"]),
      method: z.enum(METHODS),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const { price, quote } = await priceFor(service, data.plan, data.cycle);
    if (quote.total <= 0) fail("A free plan is activated from the plans screen.");

    const settings = (await service.entities.PaymentSettings.list({ sort: "-created_date", limit: 1 })).items?.[0];
    if (settings) {
      if (data.method === "bank_transfer" && settings.bank_enabled === false) fail("Bank transfer is disabled.");
      if (data.method === "lankaqr" && settings.qr_enabled === false) fail("QR payment is disabled.");
      if (data.method === "card" && settings.card_enabled !== true) fail("Card payment is not available yet.");
    }
    if (data.method === "card" && settings?.card_enabled !== true) fail("Card payment is not available yet.");

    // One open request per plan and cycle: pressing continue twice reuses it.
    const open = await service.entities.SubscriptionRequest.filter(
      { user_email: context.user.email, plan: data.plan, billing_cycle: data.cycle },
      { sort: "-created_date", limit: 5 },
    );
    const reusable = (open.items ?? []).find((row) =>
      ["pending_payment", "awaiting_verification"].includes(row.status),
    );
    if (reusable) return { request: reusable, quote };

    const reference = makeReference();
    const payment = await service.entities.Payment.create({
      user_name: context.user.full_name,
      user_email: context.user.email,
      plan: data.plan,
      billing_cycle: data.cycle,
      amount: quote.total,
      currency: price.currency || "USD",
      status: "pending",
      method: METHOD_LABEL[data.method],
      reference,
      paid_on: "",
    });

    const request = await service.entities.SubscriptionRequest.create({
      user_name: context.user.full_name,
      user_email: context.user.email,
      user_id: context.user.id,
      plan: data.plan,
      plan_name: price.name || data.plan,
      track: price.track || "bundle",
      billing_cycle: data.cycle,
      amount: quote.total,
      currency: price.currency || "USD",
      breakdown: breakdownText(quote),
      method: data.method,
      status: "pending_payment",
      reference,
      payment_id: payment.id,
    });

    await logEvent(service, context, "request_created", request, `${price.name} · ${data.cycle} · ${quote.total}`);
    return { request, quote };
  });

// The member submits their own transfer or QR evidence. This never activates anything.
export const submitPaymentEvidence = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      requestId: z.string().min(1),
      transactionReference: z.string().min(3).max(80),
      paymentDate: z.string().min(8).max(20),
      paidAmount: z.number().min(0).max(1000000),
      receiptUri: z.string().max(600).optional(),
      notes: z.string().max(600).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const request = await service.entities.SubscriptionRequest.get(data.requestId).catch(() => null);
    if (!request) fail("That payment request no longer exists.", 404);
    // Ownership: only the member who created the request may submit evidence.
    if (request.user_email !== context.user.email) fail("This request belongs to another member.", 403);
    if (request.status === "approved") fail("This payment is already approved.");
    if (request.status === "cancelled") fail("This request was cancelled.");

    // Duplicate transaction prevention across every request.
    const clash = await service.entities.SubscriptionRequest.filter(
      { transaction_reference: data.transactionReference },
      { limit: 5 },
    );
    const duplicate = (clash.items ?? []).find(
      (row) => row.id !== request.id && row.status !== "rejected" && row.status !== "cancelled",
    );
    if (duplicate) fail("That transaction reference is already used on another request.", 409);

    const patch = {
      status: "awaiting_verification",
      transaction_reference: data.transactionReference,
      payment_date: data.paymentDate,
      paid_amount: round(data.paidAmount),
      receipt_uri: data.receiptUri || request.receipt_uri || "",
      notes: data.notes || "",
    };
    const updated = await service.entities.SubscriptionRequest.update(request.id, patch);

    if (request.payment_id) {
      await service.entities.Payment
        .update(request.payment_id, {
          status: "awaiting_verification",
          transaction_reference: data.transactionReference,
          payment_date: data.paymentDate,
          receipt_uri: patch.receipt_uri,
          notes: patch.notes,
        })
        .catch(() => null);
    }

    await logEvent(service, context, "evidence_submitted", updated, `Ref ${data.transactionReference}`);
    return updated;
  });

export const getMyRequests = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .asServiceRole.entities.SubscriptionRequest.filter(
        { user_email: context.user.email },
        { sort: "-created_date", limit: 10 },
      );
    return page.items ?? [];
  });

export const listPaymentRequests = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireAdmin(context);
    const service = context.getBase44().asServiceRole;
    const [requests, events] = await Promise.all([
      service.entities.SubscriptionRequest.list({ sort: "-created_date", limit: 200 }),
      service.entities.PaymentEvent.list({ sort: "-at", limit: 40 }),
    ]);
    return { requests: requests.items ?? [], events: events.items ?? [] };
  });

// Approving activates the plan; rejecting closes the request. Only an admin can.
export const verifyPayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      requestId: z.string().min(1),
      action: z.enum(["approve", "reject"]),
      note: z.string().max(600).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const service = context.getBase44().asServiceRole;
    const request = await service.entities.SubscriptionRequest.get(data.requestId).catch(() => null);
    if (!request) fail("That request no longer exists.", 404);
    if (request.status === "approved") return { request, already: true };

    const reviewed = { reviewed_by: context.user.full_name || context.user.email, reviewed_at: new Date().toISOString() };

    if (data.action === "reject") {
      const updated = await service.entities.SubscriptionRequest.update(request.id, {
        status: "rejected",
        admin_note: data.note || "",
        ...reviewed,
      });
      if (request.payment_id) {
        await service.entities.Payment
          .update(request.payment_id, { status: "failed", notes: data.note || "", ...reviewed })
          .catch(() => null);
      }
      await logEvent(service, context, "payment_rejected", updated, data.note || "");
      return { request: updated };
    }

    // Approve: close any active subscription this one replaces, then activate.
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
          paid_on: request.payment_date || todayISO(),
          amount: round(request.paid_amount || request.amount),
          notes: data.note || "",
          ...reviewed,
        })
        .catch(() => null);
    }

    const updated = await service.entities.SubscriptionRequest.update(request.id, {
      status: "approved",
      admin_note: data.note || "",
      activated_subscription_id: subscription.id,
      ...reviewed,
    });
    await logEvent(service, context, "payment_approved", updated, `Activated ${request.plan}`);
    return { request: updated, subscription };
  });

export const getBillingSummary = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireAdmin(context);
    const service = context.getBase44().asServiceRole;
    const [subsPage, payPage, reqPage] = await Promise.all([
      service.entities.Subscription.list({ sort: "-created_date", limit: 500 }),
      service.entities.Payment.list({ sort: "-paid_on", limit: 500 }),
      service.entities.SubscriptionRequest.list({ sort: "-created_date", limit: 500 }),
    ]);

    const subs = subsPage.items ?? [];
    const payments = payPage.items ?? [];
    const requests = reqPage.items ?? [];

    const add = (map, key, amount) => {
      map[key] = round((map[key] ?? 0) + amount);
    };

    // MRR is normalised per cycle and always kept separate per currency.
    const mrr = {};
    subs
      .filter((sub) => sub.status === "active")
      .forEach((sub) => add(mrr, sub.currency || "USD", (Number(sub.amount) || 0) / monthsFor(sub.billing_cycle)));
    const arr = {};
    Object.entries(mrr).forEach(([currency, value]) => {
      arr[currency] = round(value * 12);
    });

    const collected = {};
    const byMethod = {};
    const byPlan = {};
    payments
      .filter((payment) => payment.status === "paid")
      .forEach((payment) => {
        const currency = payment.currency || "USD";
        const amount = Number(payment.amount) || 0;
        add(collected, currency, amount);
        byMethod[currency] = byMethod[currency] ?? {};
        add(byMethod[currency], payment.method || "Unspecified", amount);
        byPlan[currency] = byPlan[currency] ?? {};
        add(byPlan[currency], payment.plan || "unknown", amount);
      });

    return {
      mrr,
      arr,
      collected,
      byMethod,
      byPlan,
      counts: {
        active: subs.filter((sub) => sub.status === "active").length,
        pending: subs.filter((sub) => sub.status === "pending").length,
        awaitingVerification: requests.filter((row) => row.status === "awaiting_verification").length,
        openRequests: requests.filter((row) => row.status === "pending_payment").length,
        expired: subs.filter((sub) => sub.status === "expired").length,
        failed: payments.filter((payment) => payment.status === "failed").length,
        refunded: payments.filter((payment) => payment.status === "refunded").length,
      },
    };
  });