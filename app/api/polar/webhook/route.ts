import { type NextRequest, NextResponse } from "next/server";
import { isSignedByPolar, readSubscriptionChange } from "@/lib/polar-webhook";
import { TIER_OFFERS } from "@/lib/sponsor-tiers";
import {
  applySubscription,
  getSponsorDb,
  listSponsors,
  tierOfProduct,
  webhookSecret,
} from "@/lib/sponsors";

export const dynamic = "force-dynamic";

/* Polar calls this when a sponsorship subscription starts, changes or ends.
   A paid one puts its ad on the site at once; an ended one takes it down.
   Needs POLAR_WEBHOOK_SECRET on the server. */

/** Polar's events are a few kilobytes; anything far larger is not one */
const MAX_BODY_CHARS = 200_000;

const reply = (status: number, note: string) =>
  NextResponse.json({ note }, { status });

export async function POST(request: NextRequest) {
  const secret = webhookSecret();
  if (!secret) {
    return reply(503, "not set up");
  }

  const body = await request.text();
  if (
    body.length > MAX_BODY_CHARS ||
    !isSignedByPolar(body, request.headers, secret)
  ) {
    return reply(403, "bad signature");
  }

  const change = readSubscriptionChange(body, tierOfProduct);
  if (!change) {
    // Signed, but not about a sponsorship: nothing to do, and no retry
    return reply(202, "ignored");
  }

  // A failure here answers 500, so Polar sends the event again later
  const db = await getSponsorDb();
  if (!db) {
    return reply(503, "no storage");
  }
  const changed = await applySubscription(db, change);
  if (changed === 0 && change.live) {
    // Paid, but for no ad the site knows: the checkout link was opened
    // without an ad, or the ad was dropped. Left in the log to follow up.
    console.warn(
      `[sponsors] subscription ${change.subscriptionId} matches no ad`
    );
  }
  if (changed > 0 && change.live) {
    // Two payments for a tier's last spot can both land. Both ads run and
    // share the placement; the log says so, to follow up.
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
  return reply(200, changed > 0 ? "applied" : "no matching sponsor");
}
