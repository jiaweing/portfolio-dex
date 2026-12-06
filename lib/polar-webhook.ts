import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { SponsorTier } from "@/lib/sponsor-tiers";
import type { SubscriptionChange } from "@/lib/sponsors";

/* UNUSED since sponsors moved to Stripe (lib/stripe-webhook.ts); kept only
   so the move can be undone. Delete with lib/polar-sponsors.ts and
   app/api/polar/webhook.

   Reads Polar's webhook calls: checks that Polar signed them, then works out
   what a subscription event means for a sponsor. Server only.

   POLAR_WEBHOOK_SECRET is the endpoint's signing secret from Polar. Only
   the sponsor tier products count; events about any other product in the
   same Polar organization are left alone. */

/** How far a call's timestamp may be from now, either way */
const TOLERANCE_SECONDS = 300;
const SECRET_PREFIX = "whsec_";

/** The HMAC keys a secret can stand for. Polar signs with the decoded
    secret (Standard Webhooks) on endpoints made since September 2026, and
    with the secret's own text on older ones. */
function signingKeys(secret: string) {
  const keys = [Buffer.from(secret, "utf8")];
  if (secret.startsWith(SECRET_PREFIX)) {
    keys.push(Buffer.from(secret.slice(SECRET_PREFIX.length), "base64"));
  }
  return keys.filter((key) => key.length > 0);
}

function sameBytes(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** True when `body` was signed with `secret` and sent within the last few
    minutes. `body` is the raw request text, before any JSON parsing. */
export function isSignedByPolar(
  body: string,
  headers: Headers,
  secret: string,
  now = Date.now()
) {
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signatures = headers.get("webhook-signature");
  if (!(id && timestamp && signatures && secret)) {
    return false;
  }
  const sentAt = Number(timestamp);
  if (
    !Number.isFinite(sentAt) ||
    Math.abs(now / 1000 - sentAt) > TOLERANCE_SECONDS
  ) {
    return false;
  }
  const signed = `${id}.${timestamp}.${body}`;
  const expected = signingKeys(secret).map((key) =>
    createHmac("sha256", key).update(signed).digest()
  );
  // The header can carry several signatures: "v1,<base64> v1,<base64>"
  return signatures.split(" ").some((entry) => {
    const [version, value] = entry.split(",");
    if (version !== "v1" || !value) {
      return false;
    }
    const given = Buffer.from(value, "base64");
    return expected.some((digest) => sameBytes(digest, given));
  });
}

const subscriptionEvent = z.object({
  type: z.string().startsWith("subscription."),
  timestamp: z.coerce.date(),
  data: z.object({
    id: z.string().min(1).max(100),
    status: z.string(),
    product_id: z.string(),
    cancel_at_period_end: z.boolean().optional(),
    current_period_end: z.coerce.date().nullish(),
    ends_at: z.coerce.date().nullish(),
    ended_at: z.coerce.date().nullish(),
    metadata: z.record(z.string(), z.unknown()).nullish(),
  }),
});

// A subscription in one of these states pays for its slot. past_due stays
// on: Polar is still retrying the card, and ends the subscription itself if
// that fails.
const LIVE = new Set(["active", "trialing", "past_due"]);
// Not paid yet, so there is nothing to turn on or off
const UNDECIDED = new Set(["incomplete"]);

/** What a webhook body says about a sponsorship, or null when it is not a
    subscription event for one of the sponsor tier products. `tierOf` names
    the tier a product pays for. */
export function readSubscriptionChange(
  body: string,
  tierOf: (productId: string) => SponsorTier | null
): SubscriptionChange | null {
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return null;
  }
  const parsed = subscriptionEvent.safeParse(json);
  if (!parsed.success) {
    return null;
  }
  const { data, timestamp } = parsed.data;
  const tier = tierOf(data.product_id);
  if (!tier || UNDECIDED.has(data.status)) {
    return null;
  }
  const live = LIVE.has(data.status);
  // Checkout links save ?reference_id= under this key; the SDKs' own
  // checkouts use the camel case one
  const reference = data.metadata?.reference_id ?? data.metadata?.referenceId;
  const ending = data.cancel_at_period_end ? data.current_period_end : null;
  return {
    sponsorId: typeof reference === "string" ? reference : null,
    subscriptionId: data.id,
    customerId: null,
    tier,
    live,
    endsAt: (live ? (data.ends_at ?? ending) : data.ended_at) ?? null,
    at: timestamp,
  };
}
