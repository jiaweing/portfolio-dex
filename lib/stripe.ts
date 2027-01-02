import { siteConfig } from "@/lib/metadata";
import { SPONSOR_TIERS, type SponsorTier } from "@/lib/sponsor-tiers";

/* The few Stripe calls sponsoring makes, over Stripe's REST API: a hosted
   Checkout for a tier's monthly price, a look at one subscription, and a
   customer portal session. Server only: STRIPE_SECRET_KEY never leaves it.

   The Stripe account is shared with other products, so everything made here
   carries metadata site=jiaweing.com, and only the tier prices below count
   as sponsorships. */

const API = "https://api.stripe.com/v1";
/** Pinned, so responses keep the shape lib/stripe-webhook.ts reads. The
    webhook endpoint is made on the same version. */
export const STRIPE_API_VERSION = "2025-08-27.basil";
export const SPONSOR_SITE = "jiaweing.com";

/** A checkout left open this long expires, so an old tab cannot pay for an
    ad that has since gone live another way. Stripe's minimum is 30 minutes. */
const CHECKOUT_TTL_SECONDS = 60 * 60;

export const stripeKey = () => process.env.STRIPE_SECRET_KEY ?? "";

/** True for a test mode key (sk_test_, rk_test_) */
const TEST_KEY = /^[rs]k_test_/;
export const isTestKey = (key: string) => TEST_KEY.test(key);

export type TierPrices = Record<SponsorTier, string>;

/** Each tier's monthly price in live Stripe (products "jiaweing.com
    Platinum ad space" and so on, made by scripts/stripe-sponsor-setup.mjs).
    Price ids are not secret. A price change is a new price here and in
    lib/sponsor-tiers.ts. */
export const PRODUCTION_PRICES: TierPrices = {
  header: "price_1UjVaHL1q4safwNJA291K9gN",
  home: "price_1UjVaIL1q4safwNJv7tFdPr7",
  post: "price_1UjVaIL1q4safwNJdWqo79rs",
  list: "price_1UjVaJL1q4safwNJzgz7rJE7",
};

const PRICE_ID = /^price_[A-Za-z0-9]+$/;

/** The override as written, or null when it is not JSON or misses a tier */
export function readPriceOverride(raw: string): TierPrices | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return null;
  }
  const prices = parsed as Record<string, unknown>;
  const complete = SPONSOR_TIERS.every(
    (tier) => typeof prices[tier] === "string" && PRICE_ID.test(prices[tier])
  );
  const distinct =
    new Set(SPONSOR_TIERS.map((tier) => prices[tier])).size ===
    SPONSOR_TIERS.length;
  return complete && distinct
    ? (Object.fromEntries(
        SPONSOR_TIERS.map((tier) => [tier, prices[tier]])
      ) as TierPrices)
    : null;
}

let warnedPrices = false;

/** The tier prices for the key the server has, or null, which shuts
    sponsoring. STRIPE_SPONSOR_PRICES (JSON, a price id per tier) overrides
    production and must name every tier: a broken value gives nothing, never
    production's. A test mode key needs the override, since live price ids
    do not exist in test mode. */
export function tierPrices(
  env: Record<string, string | undefined> = process.env
): TierPrices | null {
  const raw = env.STRIPE_SPONSOR_PRICES;
  const key = env.STRIPE_SECRET_KEY ?? "";
  let prices: TierPrices | null;
  if (raw) {
    prices = readPriceOverride(raw);
  } else if (isTestKey(key)) {
    prices = null;
  } else {
    prices = readPriceOverride(JSON.stringify(PRODUCTION_PRICES));
  }
  if (!(prices || warnedPrices)) {
    warnedPrices = true;
    console.warn(
      `[sponsors] no Stripe price for each of ${SPONSOR_TIERS.join(", ")}; sponsoring stays shut`
    );
  }
  return prices;
}

/** The tier a Stripe price pays for, or null for any other price */
export function tierOfPrice(priceId: string | null | undefined) {
  const prices = tierPrices();
  if (!(prices && priceId)) {
    return null;
  }
  return SPONSOR_TIERS.find((tier) => prices[tier] === priceId) ?? null;
}

/** Stripe's form encoding: a[b][0]=c */
export function stripeForm(
  value: unknown,
  prefix = "",
  out = new URLSearchParams()
) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      stripeForm(item, `${prefix}[${index}]`, out);
    });
  } else if (value !== null && typeof value === "object") {
    for (const [name, item] of Object.entries(value)) {
      stripeForm(item, prefix ? `${prefix}[${name}]` : name, out);
    }
  } else if (value !== undefined && value !== null) {
    out.append(prefix, String(value));
  }
  return out;
}

export class StripeError extends Error {}

async function stripe<T>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  params?: Record<string, unknown>
): Promise<T> {
  const key = stripeKey();
  if (!key) {
    throw new StripeError("Stripe is not set up");
  }
  const query = method === "GET" && params ? `?${stripeForm(params)}` : "";
  const response = await fetch(`${API}${path}${query}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      "Stripe-Version": STRIPE_API_VERSION,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: method === "GET" ? undefined : stripeForm(params ?? {}),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await response.json().catch(() => null)) as
    | (T & { error?: { type?: string; code?: string } })
    | null;
  if (!(response.ok && json)) {
    // The type and code name the problem without echoing what was sent
    const error = json?.error;
    throw new StripeError(
      `Stripe ${method} ${path.split("/")[1]} failed: ${response.status} ${error?.type ?? ""} ${error?.code ?? ""}`.trim()
    );
  }
  return json;
}

/** Where the checkout sends the buyer back to */
const TRAILING_SLASH = /\/$/;
const sponsorPage = () =>
  `${siteConfig.url.replace(TRAILING_SLASH, "")}/sponsor`;

/** A hosted Checkout for one sponsorship. The sponsor id rides on the
    session and on the subscription it makes, so the webhook knows which ad
    the payment is for. Answers the address to send the buyer to. */
export async function createSponsorCheckout({
  sponsorId,
  tier,
  priceId,
  customerId,
}: {
  sponsorId: string;
  tier: SponsorTier;
  priceId: string;
  /** The Stripe customer of an ad being renewed, so their card is known */
  customerId: string | null;
}) {
  const metadata = { site: SPONSOR_SITE, sponsor_id: sponsorId, tier };
  const session = await stripe<{ url: string | null }>(
    "POST",
    "/checkout/sessions",
    {
      mode: "subscription",
      // Card only: a bank debit can fail days after the ad went up
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: sponsorId,
      customer: customerId ?? undefined,
      metadata,
      subscription_data: { metadata },
      success_url: `${sponsorPage()}?checkout_id={CHECKOUT_SESSION_ID}`,
      cancel_url: sponsorPage(),
      expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
    }
  );
  if (!session.url) {
    throw new StripeError("Stripe gave no checkout address");
  }
  return session.url;
}

/** One subscription as Stripe has it now */
export const getSubscription = (id: string) =>
  stripe<unknown>("GET", `/subscriptions/${encodeURIComponent(id)}`);

/** States in which a subscription still charges and can be cancelled */
const CHARGING = new Set(["active", "trialing", "past_due"]);

/** Ends a subscription at once, with no proration and no final invoice,
    when Stripe says it still charges. Asked fresh, so a late event about one
    that has already ended changes nothing. Answers true when it cancelled. */
export async function cancelIfCharging(id: string) {
  const path = `/subscriptions/${encodeURIComponent(id)}`;
  const now = await stripe<{ status?: string }>("GET", path);
  if (!CHARGING.has(now.status ?? "")) {
    return false;
  }
  await stripe<unknown>("DELETE", path);
  return true;
}

/** The id of the site's own portal setup, where a sponsor cancels, or "" when
    it is missing or is not a portal configuration id */
export function portalConfiguration() {
  const id = process.env.STRIPE_PORTAL_CONFIGURATION ?? "";
  return id.startsWith("bpc_") ? id : "";
}

/** A one-off link into the customer portal, signed in as this customer,
    with the site's own portal setup (STRIPE_PORTAL_CONFIGURATION). Without
    it this refuses: the account's default setup belongs to the account's
    other products. */
export async function createPortalSession(customerId: string) {
  const configuration = portalConfiguration();
  if (!configuration) {
    throw new StripeError("STRIPE_PORTAL_CONFIGURATION is not set");
  }
  const session = await stripe<{ url: string }>(
    "POST",
    "/billing_portal/sessions",
    { customer: customerId, return_url: sponsorPage(), configuration }
  );
  return session.url;
}
