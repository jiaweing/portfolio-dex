/* The three sponsor tiers. Safe for the browser: no keys live here. Each
   tier is its own monthly product in Polar, so a price change there needs
   the same change here. A higher tier also gets every placement of the tiers
   below it. */

export const SPONSOR_TIERS = ["header", "home", "post"] as const;

export type SponsorTier = (typeof SPONSOR_TIERS)[number];

/** Where an ad can show */
export type Placement = "header" | "homeCard" | "homeList" | "post";

export interface TierOffer {
  name: string;
  /** US dollars a month, as charged by the tier's Polar product */
  priceUsd: number;
  /** How many sponsors of this tier the site carries at once */
  slots: number;
  /** One line on where the ad goes */
  summary: string;
  placements: readonly Placement[];
}

export const TIER_OFFERS: Record<SponsorTier, TierOffer> = {
  header: {
    name: "Header",
    priceUsd: 99,
    slots: 1,
    summary: "A bar at the top of every page, for one sponsor at a time.",
    // The bar already runs on every post, so the post line leaves it out
    placements: ["header", "homeCard"],
  },
  home: {
    name: "Home",
    priceUsd: 49,
    slots: 3,
    summary: "A large card on the home page, right under the intro.",
    placements: ["homeCard", "post"],
  },
  post: {
    name: "Blog",
    priceUsd: 29,
    slots: 6,
    summary: "At the top of every blog post, and named on the home page.",
    placements: ["homeList", "post"],
  },
};

export const PLACEMENT_LABELS: Record<Placement, string> = {
  header: "Bar at the top of every page",
  homeCard: "Large card on the home page, right under the intro",
  homeList: "Name and link on the home page, right under the intro",
  post: "At the top of every blog post",
};

export const isSponsorTier = (value: unknown): value is SponsorTier =>
  typeof value === "string" &&
  (SPONSOR_TIERS as readonly string[]).includes(value);

export const tierHas = (tier: SponsorTier, placement: Placement) =>
  TIER_OFFERS[tier].placements.includes(placement);

export const tierPrice = (tier: SponsorTier) =>
  `$${TIER_OFFERS[tier].priceUsd} a month`;

/** A tier's odds for the slot at the top of a blog post, which every sponsor
    shares: its price, so a Header sponsor shows there more often than a
    Blog one */
export const postWeight = (tier: SponsorTier) => TIER_OFFERS[tier].priceUsd;

/** The order tiers are listed in, highest first */
export const tierRank = (tier: SponsorTier) => SPONSOR_TIERS.indexOf(tier);
