import { type NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { allowWithin } from "@/lib/guestbook";
import type { SponsorList } from "@/lib/sponsor-config";
import { adError, newAdInput } from "@/lib/sponsor-schema";
import { TIER_OFFERS } from "@/lib/sponsor-tiers";
import {
  CREATE_LIMIT,
  checkoutFor,
  createPending,
  getSponsorDb,
  listSponsors,
  slotsByTier,
  sponsoringOpen,
} from "@/lib/sponsors";

export const dynamic = "force-dynamic";

/* GET: the ads on the site now and the open slots of each tier. POST: save
   an ad for a tier and answer where to pay for it. */

const NO_STORE = { "Cache-Control": "no-store" };

const refuse = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

export async function GET() {
  const db = await getSponsorDb();
  // No storage: the site simply shows no sponsors
  const sponsors = db ? await listSponsors(db) : [];
  const list: SponsorList = {
    sponsors,
    slots: slotsByTier(sponsors),
    accepting: sponsoringOpen(),
  };
  return NextResponse.json(list, { headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  const db = await getSponsorDb();
  if (!(db && sponsoringOpen())) {
    return refuse("Ad space is not on sale yet", 503);
  }

  const parsed = newAdInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return refuse(adError(parsed.error), 400);
  }

  const visitor = `sponsor:${clientIp(request.headers)}`;
  if (!(await allowWithin(db, visitor, CREATE_LIMIT))) {
    return refuse("Too many tries, come back in an hour", 429);
  }

  const { tier, ...ad } = parsed.data;
  const slots = slotsByTier(await listSponsors(db));
  if (slots[tier].open === 0) {
    return refuse(
      `Every ${TIER_OFFERS[tier].name} slot is taken right now`,
      409
    );
  }

  const created = await createPending(db, ad, tier);
  if ("error" in created) {
    return refuse("Busy right now, try again in a bit", 503);
  }

  let checkoutUrl: string | null;
  try {
    checkoutUrl = await checkoutFor({ id: created.id, tier });
  } catch (error) {
    console.error("[sponsors] checkout failed:", (error as Error).message);
    checkoutUrl = null;
  }
  if (!checkoutUrl) {
    // The unpaid row is dropped with the other stale ones after a week
    return refuse("Checkout didn't open, try again in a bit", 502);
  }

  return NextResponse.json(
    { ...created, checkoutUrl },
    { status: 201, headers: NO_STORE }
  );
}
