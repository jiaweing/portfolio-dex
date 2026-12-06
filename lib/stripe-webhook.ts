import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { SponsorTier } from "@/lib/sponsor-tiers";
import type { SubscriptionChange } from "@/lib/sponsors";
import { SPONSOR_SITE } from "@/lib/stripe";

/* Reads Stripe's webhook calls: checks that Stripe signed them, then works
   out what an event means for a sponsor. Pure, so it is tested without
   Stripe or a database. Server only.

   STRIPE_WEBHOOK_SECRET is the endpoint's signing secret (whsec_...). The
   Stripe account also runs other products, so only subscriptions to the
   sponsor tier prices count; everything else is left alone. */

/** How far a call's timestamp may be from now, either way */
const TOLERANCE_SECONDS = 300;

function sameBytes(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

const HEX = /^[0-9a-f]+$/i;

/** True when `body` was signed with `secret` and sent within the last few
    minutes. `body` is the raw request text, before any JSON parsing;
    `header` is the Stripe-Signature header: "t=<unix>,v1=<hex>,v1=<hex>". */
export function isSignedByStripe(
  body: string,
  header: string | null,
  secret: string,
  now = Date.now()
) {
  if (!(header && secret)) {
    return false;
  }
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const at = part.indexOf("=");
    const name = part.slice(0, at).trim();
    const value = part.slice(at + 1).trim();
    if (name === "t") {
      timestamp = value;
    } else if (name === "v1" && HEX.test(value)) {
      signatures.push(value);
    }
  }
  const sentAt = Number(timestamp);
  if (
    !(timestamp && Number.isInteger(sentAt)) ||
    Math.abs(now / 1000 - sentAt) > TOLERANCE_SECONDS ||
    signatures.length === 0
  ) {
    return false;
  }
  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`, "utf8")
    .digest();
  return signatures.some((signature) =>
    sameBytes(expected, Buffer.from(signature, "hex"))
  );
}

/** An id, or an object Stripe expanded in its place */
const ref = z.union([
  z.string().min(1).max(255),
  z.object({ id: z.string().min(1).max(255) }).transform(({ id }) => id),
]);

const metadata = z.record(z.string(), z.string()).nullish();

const unixDate = z
  .number()
  .int()
  .positive()
  .transform((seconds) => new Date(seconds * 1000));

const subscriptionSchema = z.object({
  object: z.literal("subscription"),
  id: z.string().min(1).max(255),
  status: z.string(),
  customer: ref.nullish(),
  cancel_at_period_end: z.boolean().nullish(),
  cancel_at: unixDate.nullish(),
  ended_at: unixDate.nullish(),
  // Before API version 2025-03-31 the period sat on the subscription; since
  // then it sits on each item
  current_period_end: unixDate.nullish(),
  items: z.object({
    data: z.array(
      z.object({
        price: z.object({ id: z.string() }),
        current_period_end: unixDate.nullish(),
      })
    ),
  }),
  metadata,
});

const eventSchema = z.object({
  id: z.string(),
  type: z.string(),
  created: unixDate,
  data: z.object({ object: z.record(z.string(), z.unknown()) }),
});

const sessionSchema = z.object({
  mode: z.string(),
  subscription: ref.nullish(),
  client_reference_id: z.string().nullish(),
  metadata,
});

const invoiceSchema = z.object({
  // Before API version 2025-03-31 the subscription sat on the invoice
  subscription: ref.nullish(),
  parent: z
    .object({
      subscription_details: z
        .object({ subscription: ref.nullish(), metadata })
        .nullish(),
    })
    .nullish(),
  lines: z
    .object({
      data: z.array(
        z.object({
          price: z.object({ id: z.string() }).nullish(),
          pricing: z
            .object({
              price_details: z.object({ price: ref.nullish() }).nullish(),
            })
            .nullish(),
        })
      ),
    })
    .nullish(),
});

// A subscription in one of these states pays for its slot. past_due stays
// on: Stripe is still retrying the card, and ends or marks it unpaid itself
// when that fails, which takes the ad down.
const LIVE = new Set(["active", "trialing", "past_due"]);
// Not paid yet, so there is nothing to turn on or off
const UNDECIDED = new Set(["incomplete"]);

/** What a subscription object says about a sponsorship, or null when it is
    not one: no item is a sponsor tier price, or it is not paid yet.
    `sponsorHint` is the ad id the checkout carried, if any. */
export function readSubscription(
  json: unknown,
  at: Date,
  tierOf: (priceId: string) => SponsorTier | null,
  sponsorHint: string | null = null
): SubscriptionChange | null {
  const parsed = subscriptionSchema.safeParse(json);
  if (!parsed.success) {
    return null;
  }
  const sub = parsed.data;
  const item = sub.items.data.find((entry) => tierOf(entry.price.id));
  const tier = item ? tierOf(item.price.id) : null;
  if (!(item && tier) || UNDECIDED.has(sub.status)) {
    return null;
  }
  const live = LIVE.has(sub.status);
  const periodEnd = item.current_period_end ?? sub.current_period_end ?? null;
  const ending =
    sub.cancel_at ?? (sub.cancel_at_period_end ? periodEnd : null) ?? null;
  // The sponsor id on the subscription was set by this site's server when
  // it made the checkout; the session's own reference is the fallback
  const ours = sub.metadata?.site === SPONSOR_SITE;
  return {
    sponsorId: (ours ? sub.metadata?.sponsor_id : null) ?? sponsorHint,
    subscriptionId: sub.id,
    customerId: sub.customer ?? null,
    tier,
    live,
    endsAt: live ? ending : (sub.ended_at ?? ending),
    at,
  };
}

/** What to do with a webhook event */
export type StripeEventAction =
  /** The event carries the subscription itself */
  | { kind: "change"; change: SubscriptionChange }
  /** Ask Stripe for the subscription's state now, then read it */
  | {
      kind: "lookup";
      subscriptionId: string;
      sponsorHint: string | null;
      at: Date;
    };

/** The price ids an invoice's lines bill, in either API version's shape */
function invoicePrices(invoice: z.infer<typeof invoiceSchema>) {
  return (invoice.lines?.data ?? []).flatMap((line) => {
    const id = line.pricing?.price_details?.price ?? line.price?.id;
    return id ? [id] : [];
  });
}

/** A completed checkout: only one this site made counts, since the
    account's other products make their own */
function readCheckout(object: unknown, at: Date): StripeEventAction | null {
  const session = sessionSchema.safeParse(object);
  if (!session.success) {
    return null;
  }
  const {
    mode,
    metadata: meta,
    subscription,
    client_reference_id,
  } = session.data;
  if (mode !== "subscription" || meta?.site !== SPONSOR_SITE || !subscription) {
    return null;
  }
  return {
    kind: "lookup",
    subscriptionId: subscription,
    sponsorHint: client_reference_id ?? meta?.sponsor_id ?? null,
    at,
  };
}

/** A failed renewal. It changes nothing alone: the subscription's state
    decides, past_due keeps the ad up and unpaid or canceled takes it down. */
function readFailedInvoice(
  object: unknown,
  at: Date,
  tierOf: (priceId: string) => SponsorTier | null
): StripeEventAction | null {
  const invoice = invoiceSchema.safeParse(object);
  if (!invoice.success) {
    return null;
  }
  const details = invoice.data.parent?.subscription_details;
  const subscriptionId = details?.subscription ?? invoice.data.subscription;
  const ours =
    details?.metadata?.site === SPONSOR_SITE ||
    invoicePrices(invoice.data).some((price) => tierOf(price));
  return subscriptionId && ours
    ? { kind: "lookup", subscriptionId, sponsorHint: null, at }
    : null;
}

/** What a webhook body asks for, or null when it is not about a
    sponsorship here. `tierOf` names the tier a price pays for. */
export function readStripeEvent(
  body: string,
  tierOf: (priceId: string) => SponsorTier | null
): StripeEventAction | null {
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return null;
  }
  const event = eventSchema.safeParse(json);
  if (!event.success) {
    return null;
  }
  const { type, created: at, data } = event.data;
  switch (type) {
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const change = readSubscription(data.object, at, tierOf);
      return change ? { kind: "change", change } : null;
    }
    case "checkout.session.completed":
      return readCheckout(data.object, at);
    case "invoice.payment_failed":
      return readFailedInvoice(data.object, at, tierOf);
    default:
      return null;
  }
}
