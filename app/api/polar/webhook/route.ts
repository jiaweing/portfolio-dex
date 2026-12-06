import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/* Sponsors moved from Polar to Stripe (app/api/stripe/webhook): Polar's
   acceptable use policy does not allow sponsorship products. This address
   no longer changes any ad. 410 tells a sender that is still set up to stop.
   Delete this route with lib/polar-webhook.ts and lib/polar-sponsors.ts. */

export function POST() {
  return NextResponse.json({ note: "moved to Stripe" }, { status: 410 });
}
