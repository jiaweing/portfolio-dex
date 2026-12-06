import { describe, expect, test } from "bun:test";
import { createHmac } from "node:crypto";
import type { SponsorTier } from "@/lib/sponsor-tiers";
import {
  isSignedByStripe,
  readStripeEvent,
  readSubscription,
} from "@/lib/stripe-webhook";

/* Run with: bun test lib */

const SECRET = "whsec_test_secret_for_unit_tests_only";
const NOW = 1_765_000_000_000;
const SPONSOR = "0b6b5c1e-2f5d-4c43-9d71-1f0c3f6a2b10";

const sign = (body: string, t: number, secret = SECRET) =>
  `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;

const PRICES: Record<string, SponsorTier> = {
  price_platinum: "header",
  price_gold: "home",
  price_silver: "post",
  price_bronze: "list",
};
const tierOf = (price: string) => PRICES[price] ?? null;

const subscription = (over: Record<string, unknown> = {}) => ({
  object: "subscription",
  id: "sub_1",
  status: "active",
  customer: "cus_1",
  cancel_at_period_end: false,
  cancel_at: null,
  ended_at: null,
  items: {
    data: [{ price: { id: "price_gold" }, current_period_end: 1_767_000_000 }],
  },
  metadata: { site: "jiaweing.com", sponsor_id: SPONSOR, tier: "home" },
  ...over,
});

const event = (type: string, object: unknown, created = 1_765_000_000) =>
  JSON.stringify({ id: "evt_1", type, created, data: { object } });

describe("isSignedByStripe", () => {
  const body = event("customer.subscription.updated", subscription());
  const t = NOW / 1000;

  test("accepts a fresh signature over the raw body", () => {
    expect(isSignedByStripe(body, sign(body, t), SECRET, NOW)).toBe(true);
  });
  test("accepts when any of several v1 signatures matches", () => {
    const header = `t=${t},v1=${"0".repeat(64)},${sign(body, t).split(",")[1]}`;
    expect(isSignedByStripe(body, header, SECRET, NOW)).toBe(true);
  });
  test("refuses no header, no secret, or an empty header", () => {
    expect(isSignedByStripe(body, null, SECRET, NOW)).toBe(false);
    expect(isSignedByStripe(body, sign(body, t), "", NOW)).toBe(false);
    expect(isSignedByStripe(body, "", SECRET, NOW)).toBe(false);
  });
  test("refuses another secret", () => {
    const header = sign(body, t, "whsec_other");
    expect(isSignedByStripe(body, header, SECRET, NOW)).toBe(false);
  });
  test("refuses a changed body", () => {
    const header = sign(body, t);
    expect(isSignedByStripe(`${body} `, header, SECRET, NOW)).toBe(false);
  });
  test("refuses a signature older or newer than five minutes", () => {
    expect(isSignedByStripe(body, sign(body, t - 301), SECRET, NOW)).toBe(
      false
    );
    expect(isSignedByStripe(body, sign(body, t + 301), SECRET, NOW)).toBe(
      false
    );
    expect(isSignedByStripe(body, sign(body, t - 299), SECRET, NOW)).toBe(true);
  });
  test("refuses a timestamp changed after signing", () => {
    const header = sign(body, t).replace(`t=${t}`, `t=${t + 1}`);
    expect(isSignedByStripe(body, header, SECRET, NOW)).toBe(false);
  });
  test("refuses v0 only, junk and a missing timestamp", () => {
    const v1 = sign(body, t).split(",")[1];
    expect(
      isSignedByStripe(body, `t=${t},${v1.replace("v1", "v0")}`, SECRET, NOW)
    ).toBe(false);
    expect(isSignedByStripe(body, `t=${t},v1=zz`, SECRET, NOW)).toBe(false);
    expect(isSignedByStripe(body, v1, SECRET, NOW)).toBe(false);
  });
});

describe("customer.subscription events", () => {
  const read = (type: string, over: Record<string, unknown> = {}) =>
    readStripeEvent(event(type, subscription(over)), tierOf);

  test("an active sponsor subscription puts its ad up at the paid tier", () => {
    expect(read("customer.subscription.updated")).toEqual({
      kind: "change",
      change: {
        sponsorId: SPONSOR,
        subscriptionId: "sub_1",
        customerId: "cus_1",
        tier: "home",
        live: true,
        endsAt: null,
        at: new Date(1_765_000_000 * 1000),
      },
    });
  });
  test("the tier follows the price, not the metadata", () => {
    const action = read("customer.subscription.updated", {
      items: { data: [{ price: { id: "price_platinum" } }] },
    });
    expect(action?.kind === "change" && action.change.tier).toBe("header");
  });
  test("another product's subscription in the account is ignored", () => {
    expect(
      read("customer.subscription.updated", {
        items: { data: [{ price: { id: "price_ryu_pro" } }] },
        metadata: {},
      })
    ).toBeNull();
  });
  test("an unpaid (incomplete) subscription changes nothing", () => {
    expect(
      read("customer.subscription.updated", { status: "incomplete" })
    ).toBeNull();
  });
  test("trialing and past_due keep the ad up; unpaid, paused and canceled end it", () => {
    for (const status of ["trialing", "past_due"]) {
      const action = read("customer.subscription.updated", { status });
      expect(action?.kind === "change" && action.change.live).toBe(true);
    }
    for (const status of [
      "unpaid",
      "paused",
      "canceled",
      "incomplete_expired",
    ]) {
      const action = read("customer.subscription.updated", { status });
      expect(action?.kind === "change" && action.change.live).toBe(false);
    }
  });
  test("cancelling at period end keeps the ad up and names the end", () => {
    const action = read("customer.subscription.updated", {
      cancel_at_period_end: true,
    });
    expect(action?.kind === "change" && action.change).toMatchObject({
      live: true,
      endsAt: new Date(1_767_000_000 * 1000),
    });
  });
  test("cancel_at (newer API versions) names the end too", () => {
    const action = read("customer.subscription.updated", {
      cancel_at: 1_766_000_000,
    });
    expect(action?.kind === "change" && action.change.endsAt).toEqual(
      new Date(1_766_000_000 * 1000)
    );
  });
  test("a deleted subscription takes the ad down as of when it ended", () => {
    const action = read("customer.subscription.deleted", {
      status: "canceled",
      ended_at: 1_765_500_000,
    });
    expect(action?.kind === "change" && action.change).toMatchObject({
      live: false,
      endsAt: new Date(1_765_500_000 * 1000),
    });
  });
  test("a sponsor id only counts from this site's own metadata", () => {
    const action = read("customer.subscription.updated", {
      metadata: { site: "ryuhq.com", sponsor_id: SPONSOR },
    });
    expect(action?.kind === "change" && action.change.sponsorId).toBeNull();
  });
  test("an expanded customer object gives its id", () => {
    const action = read("customer.subscription.updated", {
      customer: { id: "cus_9", object: "customer" },
    });
    expect(action?.kind === "change" && action.change.customerId).toBe("cus_9");
  });
});

describe("checkout.session.completed", () => {
  const session = (over: Record<string, unknown> = {}) => ({
    object: "checkout.session",
    mode: "subscription",
    subscription: "sub_1",
    client_reference_id: SPONSOR,
    payment_status: "paid",
    metadata: { site: "jiaweing.com", sponsor_id: SPONSOR, tier: "home" },
    ...over,
  });
  const read = (over: Record<string, unknown> = {}) =>
    readStripeEvent(event("checkout.session.completed", session(over)), tierOf);

  test("this site's checkout asks Stripe for its subscription", () => {
    expect(read()).toEqual({
      kind: "lookup",
      subscriptionId: "sub_1",
      sponsorHint: SPONSOR,
      at: new Date(1_765_000_000 * 1000),
    });
  });
  test("another product's checkout in the account is ignored", () => {
    expect(read({ metadata: { kind: "marketplace_purchase" } })).toBeNull();
    expect(read({ metadata: null })).toBeNull();
  });
  test("a one-off payment checkout is ignored", () => {
    expect(read({ mode: "payment", subscription: null })).toBeNull();
  });
});

describe("invoice.payment_failed", () => {
  const read = (invoice: unknown) =>
    readStripeEvent(event("invoice.payment_failed", invoice), tierOf);

  test("a sponsor invoice asks Stripe for the subscription's state", () => {
    expect(
      read({
        parent: {
          subscription_details: {
            subscription: "sub_1",
            metadata: { site: "jiaweing.com" },
          },
        },
        lines: { data: [] },
      })
    ).toMatchObject({ kind: "lookup", subscriptionId: "sub_1" });
  });
  test("a sponsor price on a line is enough, in either API shape", () => {
    expect(
      read({
        parent: { subscription_details: { subscription: "sub_1" } },
        lines: {
          data: [{ pricing: { price_details: { price: "price_bronze" } } }],
        },
      })
    ).toMatchObject({ kind: "lookup", subscriptionId: "sub_1" });
    expect(
      read({
        subscription: "sub_2",
        lines: { data: [{ price: { id: "price_silver" } }] },
      })
    ).toMatchObject({ kind: "lookup", subscriptionId: "sub_2" });
  });
  test("another product's failed invoice is ignored", () => {
    expect(
      read({
        parent: {
          subscription_details: { subscription: "sub_9", metadata: {} },
        },
        lines: {
          data: [{ pricing: { price_details: { price: "price_ryu" } } }],
        },
      })
    ).toBeNull();
  });
});

describe("anything else", () => {
  test("other event types, bad JSON and odd shapes are ignored", () => {
    expect(
      readStripeEvent(event("customer.created", { id: "cus_1" }), tierOf)
    ).toBeNull();
    expect(readStripeEvent("not json", tierOf)).toBeNull();
    expect(readStripeEvent("[]", tierOf)).toBeNull();
    expect(
      readStripeEvent(
        event("customer.subscription.updated", { id: "sub_1" }),
        tierOf
      )
    ).toBeNull();
  });
  test("a looked-up subscription reads like an inline one", () => {
    const change = readSubscription(
      subscription(),
      new Date(0),
      tierOf,
      "hint"
    );
    expect(change?.sponsorId).toBe(SPONSOR);
    expect(
      readSubscription(
        subscription({ metadata: {} }),
        new Date(0),
        tierOf,
        "hint"
      )?.sponsorId
    ).toBe("hint");
  });
});
