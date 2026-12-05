import type { SiteStats } from "@/lib/plausible";
import {
  type Placement,
  postWeight,
  type SponsorTier,
  tierHas,
} from "@/lib/sponsor-tiers";

/* What each placement reaches: the pages it shows on and the pageviews a
   month those pages get. Shared by the tier cards and the comparison table,
   so both always show the same numbers. */

export const PLACEMENTS: Placement[] = [
  "header",
  "homeCard",
  "homeList",
  "post",
];

/** The pages each placement shows on */
export const PLACEMENT_PAGES: Record<Placement, "all" | "home" | "blog"> = {
  header: "all",
  homeCard: "home",
  homeList: "home",
  post: "blog",
};

export const PAGE_NAMES = {
  all: "All pages",
  home: "Home page",
  blog: "Blog posts",
} as const;

/** Pageviews a month on the pages a placement shows on, or 0 when the site
    doesn't know them */
export function monthlyViews(placement: Placement, stats: SiteStats) {
  const yearly = {
    all: stats.pageviews,
    home: stats.pagePageviews.home,
    blog: stats.pagePageviews.blog,
  }[PLACEMENT_PAGES[placement]];
  return yearly / 12;
}

/** "1.7x": how often a tier shows at the top of a blog post next to a
    Silver sponsor, or null for a tier that is not in that spot */
export function postOdds(tier: SponsorTier) {
  if (!tierHas(tier, "post")) {
    return null;
  }
  const times = postWeight(tier) / postWeight("post");
  return `${Number(times.toFixed(1))}x`;
}
