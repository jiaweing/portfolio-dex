import { type NextRequest, NextResponse } from "next/server";
import { isSignedByPolar, readSubscriptionChange } from "@/lib/polar-webhook";
import { applySubscription, getSponsorDb, polarSponsor } from "@/lib/sponsors";

export const dynamic = "force-dynamic";

/* Polar calls this when a sponsorship subscription starts, changes or ends.
   A paid one puts its ad on the site at once; an ended one takes it down.
   Needs POLAR_WEBHOOK_SECRET on the server. */

/** Polar's events are a few kilobytes; anything far larger is not one */
const MAX_BODY_CHARS = 200_000;

const reply = (status: number, note: string) =>
  NextResponse.json({ note }, { status });

export async function POST(request: NextRequest) {
  const { webhookSecret, productId } = polarSponsor();
  if (!webhookSecret) {
    return reply(503, "not set up");
  }

  const body = await request.text();
  if (
    body.length > MAX_BODY_CHARS ||
    !isSignedByPolar(body, request.headers, webhookSecret)
  ) {
    return reply(403, "bad signature");
  }

  const change = readSubscriptionChange(body, productId);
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
  return reply(200, changed > 0 ? "applied" : "no matching sponsor");
}
