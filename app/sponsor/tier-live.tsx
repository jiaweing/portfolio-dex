"use client";

import type { MouseEvent, ReactNode } from "react";
import { useSponsors } from "@/components/sponsors/sponsor-api";
import { SPONSOR_OFFER } from "@/lib/sponsor-config";
import {
  SPONSOR_TIER_EVENT,
  type SponsorTier,
  TIER_OFFERS,
} from "@/lib/sponsor-tiers";

/* The parts of a tier card that follow the live sponsor list: how many of
   its spots are open, and a book button that knows when the tier is full.
   Until the list is in they show the tier's total, so the card never
   jumps. */

function useSpots(tier: SponsorTier) {
  const { data } = useSponsors();
  const total = data?.slots[tier].total ?? TIER_OFFERS[tier].slots;
  return { total, open: data?.slots[tier].open, accepting: data?.accepting };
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

/** A link down to the form on this page with `tier` picked. It stays on
    the page: no page sweep, the address gains ?tier= for a reload or a
    shared link, and the form is told at once, even when that tier is
    already in the address. A new tab or a click without JavaScript still
    follows the plain link. */
export function BookTierLink({
  tier,
  className,
  children,
}: {
  tier: SponsorTier;
  className?: string;
  children: ReactNode;
}) {
  const href = `?tier=${tier}#book`;
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    const url = new URL(window.location.href);
    url.searchParams.set("tier", tier);
    url.hash = "book";
    window.history.replaceState(null, "", url);
    window.dispatchEvent(
      new CustomEvent<SponsorTier>(SPONSOR_TIER_EVENT, { detail: tier })
    );
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("book")
      ?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  };
  return (
    <a className={className} href={href} onClick={onClick}>
      {children}
    </a>
  );
}

/** The card's button: to the form with this tier picked, to an email for
    the next spot when the tier is full, or to an email to book while the
    checkout is switched off */
export function TierBook({ tier }: { tier: SponsorTier }) {
  const { open, accepting } = useSpots(tier);
  const { name } = TIER_OFFERS[tier];
  const mail = (subject: string) =>
    `mailto:${SPONSOR_OFFER.contactEmail}?subject=${encodeURIComponent(subject)}`;
  if (open === 0) {
    return (
      <a
        className="metal-book tier-card-book"
        href={mail(`Next ${name} sponsor spot`)}
      >
        Ask for the next spot
      </a>
    );
  }
  // Until the list is in, the card shows the book button, so it never jumps
  if (accepting === false) {
    return (
      <a
        className="metal-book tier-card-book"
        href={mail(`${name} sponsor spot`)}
      >
        Email to book {name}
      </a>
    );
  }
  return (
    <BookTierLink className="metal-book tier-card-book" tier={tier}>
      Book {name}
    </BookTierLink>
  );
}
