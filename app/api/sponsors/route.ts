import { type NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { allowWithin } from "@/lib/guestbook";
import {
  adError,
  adInput,
  SPONSOR_OFFER,
  type SponsorList,
} from "@/lib/sponsor-config";
import {
  CREATE_LIMIT,
  checkoutUrl,
  createPending,
  getSponsorDb,
  listSponsors,
  openSlots,
  sponsoringOpen,
} from "@/lib/sponsors";

export const dynamic = "force-dynamic";

/* GET: the ads on the site now. POST: save an ad and answer where to pay
   for it. */

const NO_STORE = { "Cache-Control": "no-store" };

const refuse = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

export async function GET() {
  const db = await getSponsorDb();
  // No storage: the site simply shows no sponsors
  const sponsors = db ? await listSponsors(db) : [];
  const open = sponsoringOpen() ? openSlots(sponsors.length) : 0;
  const list: SponsorList = {
    sponsors,
    slots: { total: SPONSOR_OFFER.slots, open },
    accepting: sponsoringOpen(),
  };
  return NextResponse.json(list, { headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  const db = await getSponsorDb();
  if (!(db && sponsoringOpen())) {
    return refuse("Sponsoring is not open yet", 503);
  }

  const parsed = adInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return refuse(adError(parsed.error), 400);
  }

  const visitor = `sponsor:${clientIp(request.headers)}`;
  if (!(await allowWithin(db, visitor, CREATE_LIMIT))) {
    return refuse("Too many tries, come back in an hour", 429);
  }

  const taken = (await listSponsors(db)).length;
  if (openSlots(taken) === 0) {
    return refuse("Every slot is taken right now", 409);
  }

  const created = await createPending(db, parsed.data);
  if ("error" in created) {
    return refuse("Busy right now, try again in a bit", 503);
  }

  return NextResponse.json(
    { ...created, checkoutUrl: checkoutUrl(created.id) },
    { status: 201, headers: NO_STORE }
  );
}
