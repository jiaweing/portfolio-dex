import { type NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { allowWithin } from "@/lib/guestbook";
import type { RouteProps } from "@/lib/route-props";
import { adError, adInput } from "@/lib/sponsor-schema";
import {
  EDIT_LIMIT,
  getMine,
  getSponsorDb,
  type MySponsorship,
  sponsoringOpen,
  updateAd,
} from "@/lib/sponsors";

export const dynamic = "force-dynamic";

/* One sponsorship, for its author only: the x-sponsor-token header carries
   the edit token they got when they wrote the ad. GET answers where it
   stands, PATCH rewrites the ad. Paying and the customer portal are POSTs
   on ./checkout and ./portal. */

const NO_STORE = { "Cache-Control": "no-store" };

const refuse = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

// A missing ad and a wrong token look the same from outside
const notYours = () => refuse("Not found", 404);

/** The state, plus whether it can be paid for now. The Stripe customer
    stays on the server. */
const answer = ({ state }: MySponsorship) =>
  NextResponse.json(
    { ...state, payable: state.status !== "active" && sponsoringOpen() },
    { headers: NO_STORE }
  );

export async function GET(request: NextRequest, { params }: RouteProps<"id">) {
  const db = await getSponsorDb();
  if (!db) {
    return refuse("Ad space is not on sale yet", 503);
  }
  const { id } = await params;
  const token = request.headers.get("x-sponsor-token") ?? "";
  const mine = await getMine(db, id, token);
  return mine ? answer(mine) : notYours();
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteProps<"id">
) {
  const db = await getSponsorDb();
  if (!db) {
    return refuse("Ad space is not on sale yet", 503);
  }
  const parsed = adInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return refuse(adError(parsed.error), 400);
  }
  const visitor = `sponsor-edit:${clientIp(request.headers)}`;
  if (!(await allowWithin(db, visitor, EDIT_LIMIT))) {
    return refuse("Too many edits, come back in an hour", 429);
  }
  const { id } = await params;
  const token = request.headers.get("x-sponsor-token") ?? "";
  const mine = await updateAd(db, id, token, parsed.data);
  return mine ? answer(mine) : notYours();
}
