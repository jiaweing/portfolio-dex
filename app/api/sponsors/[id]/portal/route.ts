import { type NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { allowWithin } from "@/lib/guestbook";
import type { RouteProps } from "@/lib/route-props";
import { EDIT_LIMIT, getMine, getSponsorDb } from "@/lib/sponsors";
import { createPortalSession } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/* POST: a one-off link into Stripe's customer portal (invoices, card,
   cancelling) for the customer who paid for this ad, for its author only
   (x-sponsor-token). Answers where to go. */

const NO_STORE = { "Cache-Control": "no-store" };

const refuse = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

export async function POST(request: NextRequest, { params }: RouteProps<"id">) {
  const db = await getSponsorDb();
  if (!db) {
    return refuse("Ad space is not on sale yet", 503);
  }
  const visitor = `sponsor-portal:${clientIp(request.headers)}`;
  if (!(await allowWithin(db, visitor, EDIT_LIMIT))) {
    return refuse("Too many tries, come back in an hour", 429);
  }
  const { id } = await params;
  const token = request.headers.get("x-sponsor-token") ?? "";
  const mine = await getMine(db, id, token);
  if (!mine?.customerId) {
    // No ad, a wrong token or nothing paid yet look the same from outside
    return refuse("Not found", 404);
  }
  try {
    const portalUrl = await createPortalSession(mine.customerId);
    return NextResponse.json({ portalUrl }, { headers: NO_STORE });
  } catch (error) {
    console.error("[sponsors] portal failed:", (error as Error).message);
    return refuse("The billing page didn't open, try again in a bit", 502);
  }
}
