import { TierDiagram } from "@/app/sponsor/tier-diagram";
import { TierBook, TierSpots } from "@/app/sponsor/tier-live";
import {
  monthlyViews,
  PAGE_NAMES,
  PLACEMENT_PAGES,
  postOdds,
} from "@/app/sponsor/tier-reach";
import { MetalPlate } from "@/components/sponsors/metal-plate";
import type { SiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import {
  type Placement,
  SPONSOR_TIERS,
  type SponsorTier,
  TIER_OFFERS,
  tierBelow,
  tierHas,
  tierIncludesBelow,
} from "@/lib/sponsor-tiers";
import "./tier-cards.css";

/* The three tiers as plates of their metal, Platinum first and largest.
   Each plate says what the tier costs, where its ad shows (in words and as
   a small drawing), what those pages get in pageviews a month, how many
   spots are open, and books it. The comparison table under the cards has
   the same facts side by side. */

/** Each placement as a short line on a card */
const PERKS: Record<Placement, string> = {
  header: "Bar at the top of every page",
  homeCard: "Large card on the home page",
  homeList: "Name and link on the home page",
  post: "Line at the top of every blog post",
};

/** One place the ad shows, with the pageviews a month it reaches */
function Perk({
  tier,
  place,
  stats,
}: {
  tier: SponsorTier;
  place: Placement;
  stats: SiteStats;
}) {
  const views = monthlyViews(place, stats);
  const odds = place === "post" ? postOdds(tier) : null;
  const pages = PAGE_NAMES[PLACEMENT_PAGES[place]].toLowerCase();
  return (
    <li>
      <span className="block font-medium">{PERKS[place]}</span>
      {views > 0 ? (
        <span className="metal-soft block text-xs">
          <span className="metal-num tier-perk-num">{shortCount(views)}</span>{" "}
          pageviews a month, {pages}
        </span>
      ) : null}
      {odds && odds !== "1x" ? (
        <span className="metal-soft block text-xs">
          Shown {odds} as often as a {TIER_OFFERS.post.name} sponsor
        </span>
      ) : null}
    </li>
  );
}

function TierCard({ tier, stats }: { tier: SponsorTier; stats: SiteStats }) {
  const offer = TIER_OFFERS[tier];
  const below = tierBelow(tier);
  // "Everything in Silver" only when the tier's places really cover it
  const inherits = below !== null && tierIncludesBelow(tier);
  const places = offer.placements.filter(
    (place) => !(inherits && below && tierHas(below, place))
  );
  return (
    <li className="tier-cards-item" data-tier={tier}>
      <MetalPlate className="tier-card" metal={offer.metal}>
        <div className="tier-card-head">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h3 className="metal-name tier-card-name">{offer.name}</h3>
            <TierSpots tier={tier} />
          </div>
          <p className="tier-card-price">
            <span className="metal-num">${offer.priceUsd}</span>
            <span className="metal-soft text-sm"> a month</span>
          </p>
          <p className="mt-2 text-sm leading-snug">{offer.summary}</p>
        </div>
        <TierDiagram tier={tier} />
        <ul className="tier-card-perks">
          {inherits && below ? (
            <li className="font-medium">
              Everything in {TIER_OFFERS[below].name}
            </li>
          ) : null}
          {places.map((place) => (
            <Perk key={place} place={place} stats={stats} tier={tier} />
          ))}
        </ul>
        <TierBook tier={tier} />
      </MetalPlate>
    </li>
  );
}

export function TierCards({ stats }: { stats: SiteStats }) {
  return (
    <div className="tier-cards">
      <ul className="tier-cards-grid">
        {SPONSOR_TIERS.map((tier) => (
          <TierCard key={tier} stats={stats} tier={tier} />
        ))}
      </ul>
    </div>
  );
}
