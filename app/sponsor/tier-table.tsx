import { BookTierLink } from "@/app/sponsor/tier-live";
import {
  monthlyViews,
  PAGE_NAMES,
  PLACEMENT_PAGES,
  PLACEMENTS,
  postOdds,
} from "@/app/sponsor/tier-reach";
import { MetalChip } from "@/components/sponsors/metal";
import type { SiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import {
  PLACEMENT_LABELS,
  SPONSOR_TIERS,
  TIER_OFFERS,
  tierHas,
} from "@/lib/sponsor-tiers";

/* The three tiers side by side, under the tier cards: price, spots, which
   places each one shows in with the pageviews a month those pages get, and
   how often it shows at the top of a blog post. Each tier's "book" link
   opens the checkout form with that tier picked. */

/** A tier does not have this: a quiet dot, read out as "No" */
function None() {
  return (
    <>
      <span
        aria-hidden
        className="inline-block size-1.5 rounded-full bg-muted-foreground/35 align-middle"
      />
      <span className="sr-only">No</span>
    </>
  );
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
                <span className="inline-flex flex-col items-center gap-1.5">
                  <MetalChip tier={tier} />
                  {TIER_OFFERS[tier].name}
                </span>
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
                      <>
                        <span aria-hidden className="text-foreground">
                          ✓
                        </span>
                        <span className="sr-only">Yes</span>
                      </>
                    ) : (
                      <None />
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
                {TIER_OFFERS.home.name} and {TIER_OFFERS.post.name} sponsors
                share that spot. Shown against a {TIER_OFFERS.post.name}{" "}
                sponsor.
              </span>
            </th>
            {SPONSOR_TIERS.map((tier) => (
              <Cell key={tier}>
                {postOdds(tier) ? (
                  <span className="text-foreground">{postOdds(tier)}</span>
                ) : (
                  <None />
                )}
              </Cell>
            ))}
          </tr>
          <tr>
            <th className="px-3 py-2.5">
              <span className="sr-only">Book</span>
            </th>
            {SPONSOR_TIERS.map((tier) => (
              <Cell key={tier}>
                <BookTierLink
                  className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                  tier={tier}
                >
                  Book
                  <span className="sr-only sm:not-sr-only">
                    {" "}
                    {TIER_OFFERS[tier].name}
                  </span>
                </BookTierLink>
              </Cell>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
