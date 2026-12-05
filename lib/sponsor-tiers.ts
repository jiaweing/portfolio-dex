/* The four sponsor tiers, named by metal the way most sponsor pages do:
   Platinum (the bar on every page), Gold (the home page card), Silver
   (blog posts) and Bronze (a name on the home page). The ids stay header,
   home, post and list: they are stored with each sponsor and map to the
   Polar products, so an id never changes. A new tier goes last. Safe for
   the browser: no keys live here. Each tier is its own monthly product in
   Polar, so a price change there needs the same change here. */

export const SPONSOR_TIERS = ["header", "home", "post", "list"] as const;

export type SponsorTier = (typeof SPONSOR_TIERS)[number];

/** The metal a tier is named after, and drawn in */
export type Metal = "platinum" | "gold" | "silver" | "bronze";

/** Where an ad can show */
export type Placement = "header" | "homeCard" | "homeList" | "post";

export interface TierOffer {
  name: string;
  metal: Metal;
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
    name: "Platinum",
    metal: "platinum",
    priceUsd: 99,
    slots: 1,
    summary: "A bar at the top of every page, for one sponsor at a time.",
    // The bar already runs on every post, so the post line leaves it out
    placements: ["header", "homeCard"],
  },
  home: {
    name: "Gold",
    metal: "gold",
    priceUsd: 49,
    slots: 3,
    summary: "A large card on the home page, right under the intro.",
    placements: ["homeCard", "post"],
  },
  post: {
    name: "Silver",
    metal: "silver",
    priceUsd: 29,
    slots: 6,
    summary: "At the top of every blog post, and named on the home page.",
    placements: ["homeList", "post"],
  },
  list: {
    name: "Bronze",
    metal: "bronze",
    priceUsd: 15,
    slots: 12,
    summary: "Your name and link on the home page, right under the intro.",
    placements: ["homeList"],
  },
};

export const PLACEMENT_LABELS: Record<Placement, string> = {
  header: "Bar at the top of every page",
  homeCard: "Large card on the home page, right under the intro",
  homeList: "Name and link on the home page, right under the intro",
  post: "At the top of every blog post",
};

/** Sent on window with a tier when a "Book" link on /sponsor picks one,
    so the form already on the page switches to it */
export const SPONSOR_TIER_EVENT = "sponsor:tier";

export const isSponsorTier = (value: unknown): value is SponsorTier =>
  typeof value === "string" &&
  (SPONSOR_TIERS as readonly string[]).includes(value);

export const tierHas = (tier: SponsorTier, placement: Placement) =>
  TIER_OFFERS[tier].placements.includes(placement);

export const tierPrice = (tier: SponsorTier) =>
  `$${TIER_OFFERS[tier].priceUsd} a month`;

/** A tier's odds for the slot at the top of a blog post, which Gold and
    Silver sponsors share: its price, so a Gold sponsor shows there more
    often than a Silver one */
export const postWeight = (tier: SponsorTier) => TIER_OFFERS[tier].priceUsd;

/** The order tiers are listed in, highest first */
export const tierRank = (tier: SponsorTier) => SPONSOR_TIERS.indexOf(tier);

/** The tier right under this one, or null for the lowest */
export const tierBelow = (tier: SponsorTier): SponsorTier | null =>
  SPONSOR_TIERS[tierRank(tier) + 1] ?? null;

/** True when a tier shows in every place the tier under it does, so its
    card may say "Everything in Silver". Read from `placements`, never
    assumed. */
export function tierIncludesBelow(tier: SponsorTier) {
  const below = tierBelow(tier);
  return below
    ? TIER_OFFERS[below].placements.every((place) => tierHas(tier, place))
    : false;
}
