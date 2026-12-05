"use client";

import { useSponsors } from "@/components/sponsors/sponsor-api";
import { SPONSOR_OFFER } from "@/lib/sponsor-config";
import { type SponsorTier, TIER_OFFERS } from "@/lib/sponsor-tiers";

/* The parts of a tier card that follow the live sponsor list: how many of
   its spots are open, and a book button that knows when the tier is full.
   Until the list is in they show the tier's total, so the card never
   jumps. */

function useSpots(tier: SponsorTier) {
  const { data } = useSponsors();
  const total = data?.slots[tier].total ?? TIER_OFFERS[tier].slots;
  return { total, open: data?.slots[tier].open };
}

function spotsLine(open: number | undefined, total: number) {
  if (open === undefined) {
    return total === 1 ? "1 spot" : `${total} spots`;
  }
  return open === 0 ? "All taken" : `${open} of ${total} open`;
}

/** "3 of 3 open", with one pip per spot: set into the plate while open,
    solid once taken */
export function TierSpots({ tier }: { tier: SponsorTier }) {
  const { open, total } = useSpots(tier);
  const taken = open === undefined ? 0 : total - open;
  const pips = Array.from({ length: total }, (_, index) => ({
    id: `pip-${index}`,
    taken: index < taken,
  }));
  return (
    <span className="tier-spots">
      <span aria-hidden className="tier-pips">
        {pips.map((pip) => (
          <span
            className="tier-pip"
            data-taken={pip.taken ? "" : undefined}
            key={pip.id}
          />
        ))}
      </span>
      <span className="tabular-nums">{spotsLine(open, total)}</span>
    </span>
  );
}

/** The card's button: to the form with this tier picked, or to an email
    for the next spot when the tier is full */
export function TierBook({ tier }: { tier: SponsorTier }) {
  const { open } = useSpots(tier);
  const { name } = TIER_OFFERS[tier];
  if (open === 0) {
    return (
      <a
        className="metal-book tier-card-book"
        href={`mailto:${SPONSOR_OFFER.contactEmail}?subject=${encodeURIComponent(`Next ${name} sponsor spot`)}`}
      >
        Ask for the next spot
      </a>
    );
  }
  return (
    <a className="metal-book tier-card-book" href={`?tier=${tier}#book`}>
      Book {name}
    </a>
  );
}
