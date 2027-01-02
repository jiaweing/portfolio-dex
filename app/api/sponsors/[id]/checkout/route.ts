import { type NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { allowWithin } from "@/lib/guestbook";
import type { RouteProps } from "@/lib/route-props";
import { TIER_OFFERS } from "@/lib/sponsor-tiers";
import {
  checkoutFor,
  EDIT_LIMIT,
  getMine,
  getSponsorDb,
  listSponsors,
  slotsByTier,
  sponsoringOpen,
} from "@/lib/sponsors";

export const dynamic = "force-dynamic";

/* POST: a fresh Stripe Checkout for an ad that is saved but not paid, or
   has ended, for its author only (x-sponsor-token). Answers where to pay. */

const NO_STORE = { "Cache-Control": "no-store" };

const refuse = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

export async function POST(request: NextRequest, { params }: RouteProps<"id">) {
  const db = await getSponsorDb();
  if (!(db && sponsoringOpen())) {
    return refuse("Ad space is not on sale yet", 503);
  }
  const visitor = `sponsor-pay:${clientIp(request.headers)}`;
  if (!(await allowWithin(db, visitor, EDIT_LIMIT))) {
    return refuse("Too many tries, come back in an hour", 429);
  }
  const { id } = await params;
  const token = request.headers.get("x-sponsor-token") ?? "";
  const mine = await getMine(db, id, token);
  if (!mine) {
    return refuse("Not found", 404);
  }
  const { sponsor, status } = mine.state;
  if (status === "active") {
    return refuse("This ad is already live", 409);
  }
  const slots = slotsByTier(await listSponsors(db));
  if (slots[sponsor.tier].open === 0) {
    return refuse(
      `Every ${TIER_OFFERS[sponsor.tier].name} slot is taken right now`,
      409
    );
  }
  try {
    const checkoutUrl = await checkoutFor(sponsor, mine.customerId);
    if (checkoutUrl) {
      return NextResponse.json({ checkoutUrl }, { headers: NO_STORE });
    }
  } catch (error) {
    console.error("[sponsors] checkout failed:", (error as Error).message);
  }
  return refuse("Checkout didn't open, try again in a bit", 502);
}
