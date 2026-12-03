import type { SiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import {
  PLACEMENT_LABELS,
  type Placement,
  postWeight,
  SPONSOR_TIERS,
  type SponsorTier,
  TIER_OFFERS,
  tierHas,
} from "@/lib/sponsor-tiers";

/* The three tiers side by side: price, spots, which places each one shows
   in with the pageviews a month those pages get, and how often it shows
   at the top of a blog post. Each tier's "book" link opens the checkout form with
   that tier picked. */

const PLACEMENTS: Placement[] = ["header", "homeCard", "homeList", "post"];

/** The pages each placement shows on */
const PLACEMENT_PAGES: Record<Placement, "all" | "home" | "blog"> = {
  header: "all",
  homeCard: "home",
  homeList: "home",
  post: "blog",
};

const PAGE_NAMES = {
  all: "All pages",
  home: "Home page",
  blog: "Blog posts",
} as const;

/** Pageviews a month on the pages a placement shows on, or 0 when the site
    doesn't know them */
function monthlyViews(placement: Placement, stats: SiteStats) {
  const yearly = {
    all: stats.pageviews,
    home: stats.pagePageviews.home,
    blog: stats.pagePageviews.blog,
  }[PLACEMENT_PAGES[placement]];
  return yearly / 12;
}

/** "1.7x": how often a tier shows at the top of a blog post next to a Blog
    sponsor, or a dash for a tier that is not in that spot */
function postOdds(tier: SponsorTier) {
  if (!tierHas(tier, "post")) {
    return "—";
  }
  const times = postWeight(tier) / postWeight("post");
  return `${Number(times.toFixed(1))}x`;
}

function Cell({ children }: { children: React.ReactNode }) {
  return (
    <td className="px-1.5 py-2.5 text-center tabular-nums sm:px-3">
      {children}
    </td>
  );
}

export function TierTable({ stats }: { stats: SiteStats }) {
  return (
    <div className="-mx-3">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left">
            <th className="px-3 py-2.5 font-normal text-muted-foreground">
              <span className="sr-only">Tier</span>
            </th>
            {SPONSOR_TIERS.map((tier) => (
              <th
                className="w-16 px-1.5 py-2.5 text-center font-semibold sm:w-24 sm:px-3"
                key={tier}
              >
                {TIER_OFFERS[tier].name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-muted-foreground">
          <tr className="bg-muted/30">
            <th className="px-3 py-2.5 text-left font-normal">A month</th>
            {SPONSOR_TIERS.map((tier) => (
              <Cell key={tier}>
                <span className="font-semibold text-foreground">
                  ${TIER_OFFERS[tier].priceUsd}
                </span>
              </Cell>
            ))}
          </tr>
          <tr>
            <th className="px-3 py-2.5 text-left font-normal">Spots</th>
            {SPONSOR_TIERS.map((tier) => (
              <Cell key={tier}>{TIER_OFFERS[tier].slots}</Cell>
            ))}
          </tr>
          {PLACEMENTS.map((placement) => {
            const views = monthlyViews(placement, stats);
            return (
              <tr key={placement}>
                <th className="px-3 py-2.5 text-left font-normal">
                  {PLACEMENT_LABELS[placement]}
                  {views > 0 ? (
                    <span className="block text-xs tabular-nums">
                      {PAGE_NAMES[PLACEMENT_PAGES[placement]]}: about{" "}
                      {shortCount(views)} pageviews a month
                    </span>
                  ) : null}
                </th>
                {SPONSOR_TIERS.map((tier) => (
                  <Cell key={tier}>
                    {tierHas(tier, placement) ? (
                      <span className="text-foreground">✓</span>
                    ) : (
                      "—"
                    )}
                  </Cell>
                ))}
              </tr>
            );
          })}
          <tr className="bg-muted/30">
            <th className="px-3 py-2.5 text-left font-normal">
              Odds for the spot at the top of a post
              <span className="block text-xs">
                Home and Blog sponsors share that spot. Shown against a Blog
                sponsor.
              </span>
            </th>
            {SPONSOR_TIERS.map((tier) => (
              <Cell key={tier}>
                <span className="text-foreground">{postOdds(tier)}</span>
              </Cell>
            ))}
          </tr>
          <tr>
            <th className="px-3 py-2.5">
              <span className="sr-only">Book</span>
            </th>
            {SPONSOR_TIERS.map((tier) => (
              <Cell key={tier}>
                <a
                  className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                  href={`?tier=${tier}#book`}
                >
                  Book
                  <span className="sr-only sm:not-sr-only">
                    {" "}
                    {TIER_OFFERS[tier].name}
                  </span>
                </a>
              </Cell>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
