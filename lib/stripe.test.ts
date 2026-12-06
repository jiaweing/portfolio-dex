import { describe, expect, test } from "bun:test";
import { PRODUCTION_PRICES, stripeForm, tierPrices } from "@/lib/stripe";

/* Run with: bun test lib */

const override = {
  header: "price_a",
  home: "price_b",
  post: "price_c",
  list: "price_d",
};

describe("tierPrices", () => {
  test("a live key with no override uses production's prices", () => {
    expect(tierPrices({ STRIPE_SECRET_KEY: "sk_live_x" })).toEqual(
      PRODUCTION_PRICES
    );
  });
  test("every production price is set and distinct", () => {
    const ids = Object.values(PRODUCTION_PRICES);
    expect(ids.every((id) => id.startsWith("price_"))).toBe(true);
    expect(new Set(ids).size).toBe(4);
  });
  test("a test key needs an override, never production's prices", () => {
    expect(tierPrices({ STRIPE_SECRET_KEY: "sk_test_x" })).toBeNull();
    expect(tierPrices({ STRIPE_SECRET_KEY: "rk_test_x" })).toBeNull();
    expect(
      tierPrices({
        STRIPE_SECRET_KEY: "sk_test_x",
        STRIPE_SPONSOR_PRICES: JSON.stringify(override),
      })
    ).toEqual(override);
  });
  test("a broken override shuts sponsoring instead of using production", () => {
    const broken = [
      "not json",
      "null",
      "[]",
      '"price_a"',
      JSON.stringify({ ...override, list: undefined }),
      JSON.stringify({ ...override, list: "" }),
      JSON.stringify({ ...override, list: 5 }),
      JSON.stringify({ ...override, list: "prod_x" }),
      JSON.stringify({ ...override, list: "price_a" }),
    ];
    for (const raw of broken) {
      expect(
        tierPrices({
          STRIPE_SECRET_KEY: "sk_live_x",
          STRIPE_SPONSOR_PRICES: raw,
        })
      ).toBeNull();
    }
  });
});

test("stripeForm nests the way Stripe reads it", () => {
  expect(
    stripeForm({
      mode: "subscription",
      line_items: [{ price: "price_a", quantity: 1 }],
      metadata: { sponsor_id: "x" },
      customer: undefined,
    }).toString()
  ).toBe(
    "mode=subscription&line_items%5B0%5D%5Bprice%5D=price_a&line_items%5B0%5D%5Bquantity%5D=1&metadata%5Bsponsor_id%5D=x"
  );
});
