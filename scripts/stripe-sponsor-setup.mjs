#!/usr/bin/env node
/* Creates what jiaweing.com's sponsor checkout needs in a Stripe account:
   one product with a monthly USD price per tier, a customer portal
   configuration of its own, and the webhook endpoint. Safe to run again: a
   product or portal configuration tagged site=jiaweing.com is reused, with
   its wording brought up to date, and an existing endpoint on the same
   address is left alone.

   It touches nothing else in the account: it only creates and changes
   objects tagged metadata.site = jiaweing.com.

   Needs Node 18+ and no packages:
     STRIPE_SECRET_KEY=... WEBHOOK_SECRET_FILE=/root/secret.txt \
       node scripts/stripe-sponsor-setup.mjs

   STRIPE_SECRET_KEY   the account's secret key (read from the environment
                       only, never printed)
   WEBHOOK_SECRET_FILE where to write the new endpoint's signing secret,
                       with mode 600. Required, so the secret never reaches
                       the terminal or a log.
   SITE_URL            defaults to https://jiaweing.com

   Prints only object ids and the STRIPE_SPONSOR_PRICES value to set. */

import { writeFileSync } from "node:fs";

const API = "https://api.stripe.com/v1";
const API_VERSION = "2025-08-27.basil";
const SITE = "jiaweing.com";
const siteUrl = (process.env.SITE_URL || `https://${SITE}`).replace(/\/$/, "");

const TIERS = [
  { tier: "header", name: "Platinum", usd: 99 },
  { tier: "home", name: "Gold", usd: 49 },
  { tier: "post", name: "Silver", usd: 29 },
  { tier: "list", name: "Bronze", usd: 15 },
];

const EVENTS = [
  "checkout.session.completed",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.payment_failed",
];

const key = process.env.STRIPE_SECRET_KEY;
const secretFile = process.env.WEBHOOK_SECRET_FILE;
if (!key) {
  console.error("Set STRIPE_SECRET_KEY");
  process.exit(1);
}
if (!secretFile) {
  console.error("Set WEBHOOK_SECRET_FILE, the file to keep the signing secret");
  process.exit(1);
}

/** Stripe's form encoding: a[b][0]=c */
function form(value, prefix = "", out = new URLSearchParams()) {
  if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) {
      form(item, `${prefix}[${index}]`, out);
    }
  } else if (value !== null && typeof value === "object") {
    for (const [name, item] of Object.entries(value)) {
      form(item, prefix ? `${prefix}[${name}]` : name, out);
    }
  } else if (value !== undefined) {
    out.append(prefix, String(value));
  }
  return out;
}

async function stripe(method, path, params, idempotencyKey) {
  const query = method === "GET" && params ? `?${form(params)}` : "";
  const response = await fetch(`${API}${path}${query}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      "Stripe-Version": API_VERSION,
      "Content-Type": "application/x-www-form-urlencoded",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: method === "GET" ? undefined : form(params ?? {}),
  });
  const json = await response.json();
  if (!response.ok) {
    // Stripe's error text names the problem, never the key
    throw new Error(
      `${method} ${path}: ${json.error?.message ?? response.status}`
    );
  }
  return json;
}

/** Every object of a list endpoint, page by page */
async function listAll(path, params = {}) {
  const items = [];
  let after;
  for (;;) {
    const page = await stripe("GET", path, {
      ...params,
      limit: 100,
      ...(after ? { starting_after: after } : {}),
    });
    items.push(...page.data);
    if (!page.has_more) {
      return items;
    }
    after = page.data.at(-1).id;
  }
}

const live = key.startsWith("sk_live_") || key.startsWith("rk_live_");
console.log(`Stripe mode: ${live ? "live" : "test"}`);

// 1. Products and prices, one per tier
const ours = (await listAll("/products", { active: true })).filter(
  (product) => product.metadata?.site === SITE
);
const prices = {};
for (const { tier, name, usd } of TIERS) {
  const productName = `${SITE} ${name} ad space`;
  const description = `${name} ad space on ${SITE}, billed monthly`;
  let product = ours.find((item) => item.metadata?.tier === tier);
  if (product) {
    // Buyers read the name and description at checkout
    if (product.name !== productName || product.description !== description) {
      product = await stripe("POST", `/products/${product.id}`, {
        name: productName,
        description,
      });
    }
    console.log(`kept product ${product.id} (${product.name})`);
  } else {
    product = await stripe(
      "POST",
      "/products",
      {
        name: productName,
        description,
        metadata: { site: SITE, tier },
        default_price_data: {
          currency: "usd",
          unit_amount: usd * 100,
          recurring: { interval: "month" },
          metadata: { site: SITE, tier },
        },
      },
      `${SITE}-sponsor-product-${tier}-v1`
    );
    console.log(`created product ${product.id} (${productName})`);
  }
  const priceId =
    typeof product.default_price === "string"
      ? product.default_price
      : product.default_price?.id;
  const price = await stripe("GET", `/prices/${priceId}`);
  const right =
    price.active &&
    price.currency === "usd" &&
    price.unit_amount === usd * 100 &&
    price.recurring?.interval === "month" &&
    price.recurring?.interval_count === 1;
  if (!right) {
    throw new Error(`${productName}: its default price is not $${usd} a month`);
  }
  prices[tier] = price.id;
}

// 2. A customer portal configuration of the site's own: invoices, card and
// cancelling at period end. Not the account default, so other products'
// portal sessions are unchanged.
const headline = `${SITE} ad space`;
const portals = await listAll("/billing_portal/configurations", {
  active: true,
});
let portal = portals.find((item) => item.metadata?.site === SITE);
if (portal) {
  if (portal.business_profile?.headline !== headline) {
    portal = await stripe(
      "POST",
      `/billing_portal/configurations/${portal.id}`,
      { business_profile: { headline } }
    );
  }
  console.log(`kept portal configuration ${portal.id}`);
} else {
  portal = await stripe(
    "POST",
    "/billing_portal/configurations",
    {
      business_profile: { headline },
      default_return_url: `${siteUrl}/sponsor`,
      features: {
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        customer_update: {
          enabled: true,
          allowed_updates: ["email", "address", "tax_id"],
        },
        subscription_cancel: { enabled: true, mode: "at_period_end" },
      },
      metadata: { site: SITE },
    },
    `${SITE}-sponsor-portal-v1`
  );
  console.log(`created portal configuration ${portal.id}`);
}

// 3. The webhook endpoint. Its secret is shown once, at creation.
const url = `${siteUrl}/api/stripe/webhook`;
const endpoints = await listAll("/webhook_endpoints");
const existing = endpoints.find((item) => item.url === url);
let endpointId;
if (existing) {
  endpointId = existing.id;
  const missing = EVENTS.filter(
    (event) => !existing.enabled_events.includes(event)
  );
  console.log(
    `kept webhook endpoint ${existing.id}; its secret was written when it was made${missing.length ? `; MISSING events: ${missing.join(", ")}` : ""}`
  );
} else {
  const endpoint = await stripe(
    "POST",
    "/webhook_endpoints",
    {
      url,
      enabled_events: EVENTS,
      api_version: API_VERSION,
      description: `${SITE} sponsors`,
      metadata: { site: SITE },
    },
    `${SITE}-sponsor-webhook-v1`
  );
  writeFileSync(secretFile, `${endpoint.secret}\n`, { mode: 0o600 });
  endpointId = endpoint.id;
  console.log(
    `created webhook endpoint ${endpoint.id}; signing secret written to ${secretFile}`
  );
}

console.log("\nSet on the site (not secret):");
console.log(`STRIPE_SPONSOR_PRICES=${JSON.stringify(prices)}`);
console.log(`STRIPE_PORTAL_CONFIGURATION=${portal.id}`);
console.log(`(webhook endpoint ${endpointId})`);
