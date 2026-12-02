import type { SiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import {
  PLACEMENT_LABELS,
  type Placement,
  SPONSOR_TIERS,
  type SponsorTier,
  TIER_OFFERS,
  tierHas,
} from "@/lib/sponsor-tiers";

/* The three tiers side by side: price, spots, how many pageviews a month the
   places they show on get, and which places those are. Each tier's "book"
   link opens the checkout form with that tier picked. */

const PLACEMENTS: Placement[] = ["header", "homeCard", "homeList", "post"];

/** Which pages each placement shows on */
const PLACEMENT_PAGES: Record<Placement, "all" | "home" | "blog"> = {
  header: "all",
  homeCard: "home",
  homeList: "home",
  post: "blog",
};

/** Pageviews a month across every page a tier shows on, or 0 when the site
    doesn't know them */
function reach(tier: SponsorTier, stats: SiteStats) {
  const pages = new Set(
    TIER_OFFERS[tier].placements.map((p) => PLACEMENT_PAGES[p])
  );
  if (pages.has("all")) {
    return stats.pageviews / 12;
  }
  const { home, blog } = stats.pagePageviews;
  if ((pages.has("home") && home <= 0) || (pages.has("blog") && blog <= 0)) {
    return 0;
  }
  return ((pages.has("home") ? home : 0) + (pages.has("blog") ? blog : 0)) / 12;
}

function Cell({ children }: { children: React.ReactNode }) {
  return <td className="px-3 py-2.5 text-center tabular-nums">{children}</td>;
}

export function TierTable({ stats }: { stats: SiteStats }) {
  const reaches = SPONSOR_TIERS.map((tier) => reach(tier, stats));
  const knowsReach = reaches.every((n) => n > 0);

  return (
    <div className="-mx-3 overflow-x-auto">
      <table className="w-full min-w-[30rem] text-sm">
        <thead>
          <tr className="text-left">
            <th className="px-3 py-2.5 font-normal text-muted-foreground">
              <span className="sr-only">Tier</span>
            </th>
            {SPONSOR_TIERS.map((tier) => (
              <th className="px-3 py-2.5 text-center font-semibold" key={tier}>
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
          {knowsReach ? (
            <tr className="bg-muted/30">
              <th className="px-3 py-2.5 text-left font-normal">
                Pageviews a month where it shows
              </th>
              {reaches.map((n, i) => (
                <Cell key={SPONSOR_TIERS[i]}>
                  <span className="text-foreground">{shortCount(n)}</span>
                </Cell>
              ))}
            </tr>
          ) : null}
          {PLACEMENTS.map((placement) => (
            <tr key={placement}>
              <th className="px-3 py-2.5 text-left font-normal">
                {PLACEMENT_LABELS[placement]}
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
          ))}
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
                  Book {TIER_OFFERS[tier].name}
                </a>
              </Cell>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
