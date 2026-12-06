import { SPONSOR_TIERS, type SponsorTier } from "@/lib/sponsor-tiers";

/* UNUSED since sponsors moved to Stripe (December 2026): Polar's
   acceptable use policy does not allow sponsorship products. Kept only so
   the move can be undone; app/api/polar/webhook answers 410 and nothing
   imports this. Delete this file, lib/polar-webhook.ts and
   app/api/polar/webhook once the Stripe checkout has run for a while.

   Each tier's (now archived) product in production Polar. */

export const POLAR_TIER_PRODUCTS: Record<SponsorTier, string> = {
  header: "4a900fd9-0a57-4855-baad-fc20aae2ae23",
  home: "d0b62ff4-899d-46a5-914f-c42febc9f0f8",
  post: "5a16d553-ac76-4308-bc74-175834addd1f",
  list: "7d8fc368-51a5-4f1b-a39c-224de938fa8a",
};

/** The tier a Polar product paid for, or null for any other product */
export const tierOfPolarProduct = (productId: string): SponsorTier | null =>
  SPONSOR_TIERS.find((tier) => POLAR_TIER_PRODUCTS[tier] === productId) ?? null;
