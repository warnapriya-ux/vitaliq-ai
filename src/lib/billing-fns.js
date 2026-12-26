import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { PLAN_TIERS, todayISO } from "@/lib/health";
import { addMonthsISO, monthsFor, quoteFor } from "@/lib/pricing";

// Plans and payments are priced and set on the server. The browser sends only
// which plan and cycle it wants; the amount comes from the catalogue the super
// admin maintains, and a paid plan always starts as pending until the team
// confirms payment.
export const requestSubscription = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      plan: z.string().min(1).max(40),
      cycle: z.enum(["monthly", "quarterly", "six_month", "annual"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const visitor = context.getBase44();
    const service = visitor.asServiceRole;

    const pricePage = await service.entities.PlanPrice.filter({ plan: data.plan }, { limit: 1 });
    const price = pricePage.items?.[0] ?? null;
    // A plan is only purchasable while the super admin keeps it active.
    if (!price || price.status === "inactive") {
      throw Object.assign(new Error("That plan is not available right now."), { status: 400 });
    }
    const tier = PLAN_TIERS.find((entry) => entry.id === data.plan) ?? null;
    const quote = quoteFor(price, tier, data.cycle);
    const isFree = quote.total <= 0;

    const payload = {
      user_name: context.user.full_name,
      user_email: context.user.email,
      plan: data.plan,
      status: isFree ? "active" : "pending",
      billing_cycle: data.cycle,
      amount: isFree ? 0 : quote.total,
      currency: price?.currency || "USD",
      started_on: todayISO(),
      renews_on: addMonthsISO(monthsFor(data.cycle)),
      auto_renew: !isFree,
    };

    const existing = await service.entities.Subscription.filter(
      { user_email: context.user.email },
      { sort: "-created_date", limit: 1 },
    );
    const current = existing.items?.[0];
    if (current) return service.entities.Subscription.update(current.id, payload);
    // Created through the member's own client so the record belongs to them.
    return visitor.entities.Subscription.create(payload);
  });

// A member can stop their renewal; the plan stays active until the paid period ends.
export const cancelMySubscription = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const service = context.getBase44().asServiceRole;
    const page = await service.entities.Subscription.filter(
      { user_email: context.user.email },
      { sort: "-created_date", limit: 1 },
    );
    const current = page.items?.[0];
    if (!current) return null;
    return service.entities.Subscription.update(current.id, { auto_renew: false });
  });

// The member's own subscription, with a lapsed renewal closed out server-side.
export const syncMySubscription = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const service = context.getBase44().asServiceRole;
    const page = await service.entities.Subscription.filter(
      { user_email: context.user.email },
      { sort: "-created_date", limit: 1 },
    );
    const subscription = page.items?.[0] ?? null;
    if (!subscription) return null;
    if (subscription.status === "active" && subscription.renews_on && subscription.renews_on < todayISO()) {
      return service.entities.Subscription.update(subscription.id, { status: "expired", auto_renew: false });
    }
    return subscription;
  });