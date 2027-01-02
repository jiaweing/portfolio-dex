import { afterEach, describe, expect, test } from "bun:test";
import type { Pool } from "pg";
import {
  checkoutFor,
  paysForNothing,
  type SubscriptionChange,
  sponsoringOpen,
} from "@/lib/sponsors";
import {
  cancelIfCharging,
  createPortalSession,
  createSponsorCheckout,
} from "@/lib/stripe";

/* Duplicate payments, card-only checkout, the portal's own setup and what
   checkout needs before it opens.
   Run with: bun test lib */

const SPONSOR = "0b6b5c1e-2f5d-4c43-9d71-1f0c3f6a2b10";
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const name of [
    "STRIPE_SECRET_KEY",
    "STRIPE_PORTAL_CONFIGURATION",
    "STRIPE_WEBHOOK_SECRET",
    "STRIPE_SPONSOR_PRICES",
    "SPONSOR_CHECKOUT_ENABLED",
    "DATABASE_URL",
  ]) {
    Reflect.deleteProperty(process.env, name);
  }
});

const change = (
  over: Partial<SubscriptionChange> = {}
): SubscriptionChange => ({
  sponsorId: SPONSOR,
  subscriptionId: "sub_2",
  customerId: "cus_1",
  tier: "home",
  live: true,
  endsAt: null,
  at: new Date(0),
  ...over,
});

/** A pool that answers one row of counts and remembers what was asked */
function fakeDb(row: { carried: number; taken: number }) {
  const asked: unknown[][] = [];
  const db = {
    query: (_sql: string, params: unknown[]) => {
      asked.push(params);
      return Promise.resolve({ rows: [row] });
    },
  } as unknown as Pool;
  return { db, asked };
}

describe("paysForNothing", () => {
  test("a second paid subscription for an ad already up pays for nothing", async () => {
    const { db, asked } = fakeDb({ carried: 0, taken: 1 });
    expect(await paysForNothing(db, change())).toBe(true);
    expect(asked).toEqual([["sub_2", SPONSOR]]);
  });
  test("a late event for the subscription an ad carries is not one", async () => {
    const { db } = fakeDb({ carried: 1, taken: 0 });
    expect(await paysForNothing(db, change())).toBe(false);
  });
  test("an ad that is not up yet is not taken", async () => {
    const { db } = fakeDb({ carried: 0, taken: 0 });
    expect(await paysForNothing(db, change())).toBe(false);
  });
  test("ended subscriptions and ones without our ad id are never cancelled", async () => {
    const { db, asked } = fakeDb({ carried: 0, taken: 1 });
    expect(await paysForNothing(db, change({ live: false }))).toBe(false);
    expect(await paysForNothing(db, change({ sponsorId: null }))).toBe(false);
    expect(await paysForNothing(db, change({ sponsorId: "x" }))).toBe(false);
    expect(asked).toEqual([]);
  });
});

/** Stands in for Stripe; answers `json` and keeps each request body */
function fakeStripe(json: unknown) {
  const bodies: string[] = [];
  globalThis.fetch = ((_url: string, init?: RequestInit) => {
    bodies.push(String(init?.body ?? ""));
    return Promise.resolve(Response.json(json));
  }) as unknown as typeof fetch;
  return bodies;
}

test("checkout takes cards only", async () => {
  process.env.STRIPE_SECRET_KEY = "sk_live_test_only";
  const bodies = fakeStripe({ url: "https://checkout.stripe.com/c/pay/x" });
  await createSponsorCheckout({
    sponsorId: SPONSOR,
    tier: "list",
    priceId: "price_x",
    customerId: null,
  });
  const sent = new URLSearchParams(bodies[0]);
  expect(sent.getAll("payment_method_types[0]")).toEqual(["card"]);
  expect(sent.get("client_reference_id")).toBe(SPONSOR);
  expect(sent.get("subscription_data[metadata][sponsor_id]")).toBe(SPONSOR);
});

describe("cancelIfCharging", () => {
  /** Stripe answering a subscription in `status`; keeps each method used */
  function fakeSubscription(status: string) {
    const methods: string[] = [];
    globalThis.fetch = ((_url: string, init?: RequestInit) => {
      methods.push(init?.method ?? "GET");
      return Promise.resolve(Response.json({ id: "sub_2", status }));
    }) as unknown as typeof fetch;
    return methods;
  }

  test("cancels a duplicate that still charges", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_live_test_only";
    for (const status of ["active", "trialing", "past_due"]) {
      const methods = fakeSubscription(status);
      expect(await cancelIfCharging("sub_2")).toBe(true);
      expect(methods).toEqual(["GET", "DELETE"]);
    }
  });
  test("a late event about one already ended cancels nothing", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_live_test_only";
    for (const status of ["canceled", "incomplete_expired", "unpaid"]) {
      const methods = fakeSubscription(status);
      expect(await cancelIfCharging("sub_2")).toBe(false);
      expect(methods).toEqual(["GET"]);
    }
  });
});

describe("createPortalSession", () => {
  test("refuses without the site's own portal setup", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_live_test_only";
    const bodies = fakeStripe({ url: "https://billing.stripe.com/p/x" });
    await expect(createPortalSession("cus_1")).rejects.toThrow(
      "STRIPE_PORTAL_CONFIGURATION"
    );
    expect(bodies).toEqual([]);
  });
  test("passes the site's setup when it is set", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_live_test_only";
    process.env.STRIPE_PORTAL_CONFIGURATION = "bpc_site";
    const bodies = fakeStripe({ url: "https://billing.stripe.com/p/x" });
    expect(await createPortalSession("cus_1")).toBe(
      "https://billing.stripe.com/p/x"
    );
    expect(new URLSearchParams(bodies[0]).get("configuration")).toBe(
      "bpc_site"
    );
  });
});

describe("sponsoringOpen", () => {
  const AD = { id: SPONSOR, tier: "home" } as const;

  /** Everything checkout needs except the portal setup */
  function setUp() {
    process.env.SPONSOR_CHECKOUT_ENABLED = "true";
    process.env.DATABASE_URL = "postgres://test-only";
    process.env.STRIPE_SECRET_KEY = "sk_live_test_only";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_only";
    Reflect.deleteProperty(process.env, "STRIPE_SPONSOR_PRICES");
    Reflect.deleteProperty(process.env, "STRIPE_PORTAL_CONFIGURATION");
  }

  test("opens once the portal setup is there too", async () => {
    setUp();
    process.env.STRIPE_PORTAL_CONFIGURATION = "bpc_site";
    fakeStripe({ url: "https://checkout.stripe.com/c/pay/x" });
    expect(sponsoringOpen()).toBe(true);
    expect(await checkoutFor(AD)).toBe("https://checkout.stripe.com/c/pay/x");
  });
  test("stays shut while a sponsor would have no way to cancel", async () => {
    setUp();
    const bodies = fakeStripe({ url: "https://checkout.stripe.com/c/pay/x" });
    expect(sponsoringOpen()).toBe(false);
    expect(await checkoutFor(AD)).toBeNull();
    for (const id of ["", "true", "price_x", " bpc_site"]) {
      process.env.STRIPE_PORTAL_CONFIGURATION = id;
      expect(sponsoringOpen()).toBe(false);
      expect(await checkoutFor(AD)).toBeNull();
    }
    expect(bodies).toEqual([]);
  });
  test("the portal setup alone does not open it", () => {
    setUp();
    process.env.STRIPE_PORTAL_CONFIGURATION = "bpc_site";
    for (const name of [
      "SPONSOR_CHECKOUT_ENABLED",
      "DATABASE_URL",
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
    ]) {
      const before = process.env[name];
      Reflect.deleteProperty(process.env, name);
      expect(sponsoringOpen()).toBe(false);
      process.env[name] = before;
    }
    expect(sponsoringOpen()).toBe(true);
  });
});
