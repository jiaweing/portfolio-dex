import { type NextRequest, NextResponse } from "next/server";
import type { Pool } from "pg";
import { TIER_OFFERS } from "@/lib/sponsor-tiers";
import {
  applySubscription,
  getSponsorDb,
  listSponsors,
  paysForNothing,
  type SubscriptionChange,
  webhookSecret,
} from "@/lib/sponsors";
import { cancelIfCharging, getSubscription, tierOfPrice } from "@/lib/stripe";
import {
  isSignedByStripe,
  readStripeEvent,
  readSubscription,
} from "@/lib/stripe-webhook";

export const dynamic = "force-dynamic";

/* Stripe calls this when a sponsorship checkout completes, its
   subscription changes or ends, or a renewal payment fails. A paid one puts
   its ad on the site at once; an ended one takes it down. Events about the
   Stripe account's other products are acknowledged and left alone.
   Needs STRIPE_WEBHOOK_SECRET (and STRIPE_SECRET_KEY) on the server. */

/** Stripe's events are a few kilobytes; anything far larger is not one */
const MAX_BODY_CHARS = 200_000;

const reply = (status: number, note: string) =>
  NextResponse.json({ note }, { status });

/** The change an event makes, asking Stripe for the subscription when the
    event only names it */
async function changeOf(body: string): Promise<SubscriptionChange | null> {
  const action = readStripeEvent(body, tierOfPrice);
  if (!action) {
    return null;
  }
  if (action.kind === "change") {
    return action.change;
  }
  const subscription = await getSubscription(action.subscriptionId);
  return readSubscription(
    subscription,
    action.at,
    tierOfPrice,
    action.sponsorHint
  );
}

export async function POST(request: NextRequest) {
  const secret = webhookSecret();
  if (!secret) {
    return reply(503, "not set up");
  }

  const body = await request.text();
  if (
    body.length > MAX_BODY_CHARS ||
    !isSignedByStripe(body, request.headers.get("stripe-signature"), secret)
  ) {
    return reply(400, "bad signature");
  }

  // A failure from here on answers 500, so Stripe sends the event again later
  const change = await changeOf(body);
  if (!change) {
    // Signed, but not about a sponsorship: nothing to do, and no retry
    return reply(200, "ignored");
  }

  const db = await getSponsorDb();
  if (!db) {
    return reply(503, "no storage");
  }
  const changed = await applySubscription(db, change);
  if (changed === 0 && change.live) {
    return reply(200, await settleUnmatched(db, change));
  }
  if (changed > 0 && change.live) {
    await warnIfOverbooked(db, change);
  }
  return reply(200, changed > 0 ? "applied" : "no matching sponsor");
}

/** A paid subscription that no ad took. A second paid checkout for an ad
    that is already up is stopped, so the sponsor is not charged every month
    for nothing; its first payment is refunded by hand from the log line. A
    late event about an old subscription that has already ended cancels
    nothing. Anything else (the ad was dropped) is logged to follow up. */
async function settleUnmatched(db: Pool, change: SubscriptionChange) {
  if (await paysForNothing(db, change)) {
    if (await cancelIfCharging(change.subscriptionId)) {
      console.warn(
        `[sponsors] cancelled duplicate subscription ${change.subscriptionId} for ad ${change.sponsorId}; refund its first payment`
      );
      return "duplicate cancelled";
    }
    return "already ended";
  }
  console.warn(
    `[sponsors] subscription ${change.subscriptionId} matches no ad`
  );
  return "no matching sponsor";
}

/** Two payments for a tier's last spot can both land. Both ads run and
    share the placement; the log says so, to follow up. */
async function warnIfOverbooked(db: Pool, change: SubscriptionChange) {
  const { slots } = TIER_OFFERS[change.tier];
  const running = (await listSponsors(db)).filter(
    (sponsor) => sponsor.tier === change.tier
  ).length;
  if (running > slots) {
    console.warn(
      `[sponsors] ${change.tier} tier runs ${running} ads on ${slots} spots`
    );
  }
}
