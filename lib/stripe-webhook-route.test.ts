import { afterEach, describe, expect, mock, test } from "bun:test";
import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/stripe/webhook/route";
import { PRODUCTION_PRICES } from "@/lib/stripe";

/* The webhook route end to end, short of the database: what it answers to
   unsigned, foreign and sponsor events. Run with: bun test lib */

const SECRET = "whsec_route_test_only";
const originalFetch = globalThis.fetch;

const post = (body: string, signature?: string) =>
  POST(
    new NextRequest("https://jiaweing.com/api/stripe/webhook", {
      method: "POST",
      body,
      headers: signature ? { "stripe-signature": signature } : {},
    })
  );

const sign = (body: string) => {
  const t = Math.floor(Date.now() / 1000);
  const v1 = createHmac("sha256", SECRET).update(`${t}.${body}`).digest("hex");
  return `t=${t},v1=${v1}`;
};

const event = (type: string, object: unknown) =>
  JSON.stringify({
    id: "evt_1",
    type,
    created: Math.floor(Date.now() / 1000),
    data: { object },
  });

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const name of [
    "STRIPE_WEBHOOK_SECRET",
    "STRIPE_SECRET_KEY",
    "DATABASE_URL",
  ]) {
    Reflect.deleteProperty(process.env, name);
  }
});

const setUp = () => {
  process.env.STRIPE_WEBHOOK_SECRET = SECRET;
  process.env.STRIPE_SECRET_KEY = "sk_live_route_test";
  process.env.DATABASE_URL = "";
};

describe("POST /api/stripe/webhook", () => {
  test("answers 503 while no signing secret is set", async () => {
    const response = await post("{}", "t=1,v1=00");
    expect(response.status).toBe(503);
  });

  test("refuses an unsigned or wrongly signed post", async () => {
    setUp();
    const body = event("customer.subscription.updated", {});
    expect((await post(body)).status).toBe(400);
    expect((await post(body, "t=1,v1=00")).status).toBe(400);
    expect((await post(`${body} `, sign(body))).status).toBe(400);
  });

  test("acknowledges another product's events without touching them", async () => {
    setUp();
    const calls = mock(() => Promise.resolve(new Response("{}")));
    globalThis.fetch = calls as unknown as typeof fetch;
    const bodies = [
      event("checkout.session.completed", {
        mode: "subscription",
        subscription: "sub_ryu",
        metadata: { kind: "marketplace_purchase" },
      }),
      event("customer.subscription.updated", {
        object: "subscription",
        id: "sub_ryu",
        status: "active",
        items: { data: [{ price: { id: "price_ryu" } }] },
      }),
      event("invoice.payment_failed", {
        parent: { subscription_details: { subscription: "sub_ryu" } },
        lines: { data: [] },
      }),
      event("charge.refunded", { id: "ch_1" }),
    ];
    for (const body of bodies) {
      const response = await post(body, sign(body));
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ note: "ignored" });
    }
    // Nothing was asked of Stripe for them
    expect(calls).not.toHaveBeenCalled();
  });

  test("a sponsor event needs storage, so Stripe retries until it is there", async () => {
    setUp();
    const body = event("customer.subscription.updated", {
      object: "subscription",
      id: "sub_1",
      status: "active",
      customer: "cus_1",
      items: { data: [{ price: { id: PRODUCTION_PRICES.home } }] },
      metadata: { site: "jiaweing.com" },
    });
    const response = await post(body, sign(body));
    expect(response.status).toBe(503);
  });

  test("a sponsor checkout asks Stripe for its subscription", async () => {
    setUp();
    const seen: string[] = [];
    globalThis.fetch = ((url: string) => {
      seen.push(String(url));
      return Promise.resolve(
        Response.json({
          object: "subscription",
          id: "sub_1",
          status: "active",
          customer: "cus_1",
          items: { data: [{ price: { id: PRODUCTION_PRICES.list } }] },
          metadata: { site: "jiaweing.com" },
        })
      );
    }) as unknown as typeof fetch;
    const body = event("checkout.session.completed", {
      mode: "subscription",
      subscription: "sub_1",
      client_reference_id: "0b6b5c1e-2f5d-4c43-9d71-1f0c3f6a2b10",
      metadata: { site: "jiaweing.com" },
    });
    const response = await post(body, sign(body));
    expect(seen).toEqual(["https://api.stripe.com/v1/subscriptions/sub_1"]);
    // Read and understood; with no database here it stops at storage
    expect(response.status).toBe(503);
  });
});
