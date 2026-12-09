"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Fragment, useState } from "react";
import { MetalChip, TierName } from "@/components/sponsors/metal";
import { useSponsors } from "@/components/sponsors/sponsor-api";
import { SponsorCard, SponsorLink } from "@/components/sponsors/sponsor-card";
import { Favicon } from "@/components/ui/Favicon";
import { adHost, type Sponsor, type SponsorList } from "@/lib/sponsor-config";
import {
  postWeight,
  SPONSOR_TIERS,
  type SponsorTier,
  TIER_OFFERS,
  tierHas,
  tierPrice,
} from "@/lib/sponsor-tiers";
import { cn } from "@/lib/utils";

/* Where the ads show, besides the header bar: the sponsors section right
   under the intro on the home page (and at the top of the sponsor page),
   and one sponsor at the top of each blog post. They are fetched in the browser, so an ad appears the moment
   it is paid for, without a rebuild. Until the answer is in, and when
   sponsoring is switched off, the slots draw nothing. */

/** An empty slot: the invitation to take it */
function OpenSlot({
  title,
  line,
  className,
}: {
  title: string;
  line: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      className={cn(
        "group flex items-center gap-3 rounded-2xl bg-muted/30 p-4 text-left transition-colors hover:bg-muted/50",
        className
      )}
      href="/sponsor"
    >
      <span
        aria-hidden
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/50 text-lg text-muted-foreground leading-none"
      >
        +
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-foreground text-sm">
          {title}
        </span>
        <span className="mt-0.5 block text-muted-foreground text-sm leading-snug">
          {line}
        </span>
      </span>
    </Link>
  );
}

/** What goes between two names in a list of `count`: ", " or " and " */
function joiner(index: number, count: number) {
  if (index === 0) {
    return "";
  }
  return index === count - 1 ? " and " : ", ";
}

/** "Platinum and Bronze spots open, from $15 a month", each tier with its
    metal chip, or null when all are full */
function openLine(list: SponsorList) {
  const open = SPONSOR_TIERS.filter((tier) => list.slots[tier].open > 0);
  if (!list.accepting || open.length === 0) {
    return null;
  }
  const cheapest = Math.min(...open.map((tier) => TIER_OFFERS[tier].priceUsd));
  return (
    <>
      {open.map((tier, index) => (
        <Fragment key={tier}>
          {joiner(index, open.length)}
          <TierName tier={tier} />
        </Fragment>
      ))}{" "}
      spots open, from ${cheapest} a month.
    </>
  );
}

/** One sponsor for a blog post, picked with odds by tier price, so a Gold
    sponsor shows on posts more often than a Silver one. The Platinum
    sponsor is left out: its bar is already on the page. */
function pickForPost(all: Sponsor[], draw: number) {
  const sponsors = all.filter((s) => tierHas(s.tier, "post"));
  const weights = sponsors.map((s) => postWeight(s.tier));
  let left = draw * weights.reduce((sum, w) => sum + w, 0);
  for (const [index, sponsor] of sponsors.entries()) {
    left -= weights[index] ?? 0;
    if (left < 0) {
      return sponsor;
    }
  }
  return sponsors.at(-1);
}

const STRIP =
  "group flex min-h-11 items-center gap-2.5 rounded-xl bg-muted/30 px-3 py-2 text-left text-sm transition-colors hover:bg-muted/50";

/** The sponsor line at the top of a blog post, under the title: one
    sponsor, a different one on each visit when there are several, or the
    invitation while there is none. Slim, so the post still starts on the
    first screen. */
export function PostSponsor({ className }: { className?: string }) {
  const { data } = useSponsors();
  // One draw per page view
  const [draw] = useState(() => Math.random());
  if (!data || (data.sponsors.length === 0 && !data.accepting)) {
    return null;
  }
  const sponsor = pickForPost(data.sponsors, draw);
  // The invitation leads to the sponsor page, hidden while checkout is off
  if (!(sponsor || data.accepting)) {
    return null;
  }
  if (!sponsor) {
    return (
      <aside
        aria-label="Sponsor"
        className={className}
        data-sponsor-slot="post"
      >
        <Link className={STRIP} href="/sponsor?tier=post#book">
          <span className="shrink-0 text-muted-foreground text-xs">
            sponsor
          </span>
          <span className="min-w-0 flex-1 truncate">
            <span className="font-medium text-foreground">Your brand here</span>
            <span className="text-muted-foreground">
              <span className="hidden sm:inline">
                {" "}
                at the top of every post
              </span>
              , {tierPrice("post")}
            </span>
          </span>
          <ArrowRight
            aria-hidden
            className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </Link>
      </aside>
    );
  }
  const host = adHost(sponsor.url);
  return (
    <aside aria-label="Sponsor" className={className} data-sponsor-slot="post">
      <SponsorLink className={STRIP} placement="post" sponsor={sponsor}>
        <span className="shrink-0 text-muted-foreground text-xs">
          sponsored by
        </span>
        <Favicon
          className="h-4 w-4 shrink-0"
          fallback={sponsor.name.charAt(0)}
          url={sponsor.url}
        />
        <span className="min-w-0 flex-1 truncate">
          <span className="font-medium text-foreground">{sponsor.name}</span>
          {/* Phones get the name alone, so nothing is cut mid word */}
          <span className="hidden text-muted-foreground sm:inline">
            {" "}
            {sponsor.tagline || host}
          </span>
        </span>
        <ArrowUpRight
          aria-hidden
          className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
        />
      </SponsorLink>
    </aside>
  );
}

/** A tier's sponsors by name: a quiet line of links */
function NamedSponsors({ sponsors }: { sponsors: Sponsor[] }) {
  return (
    <p className="text-muted-foreground text-sm leading-relaxed">
      {sponsors.map((sponsor, index) => (
        <span key={sponsor.id}>
          {joiner(index, sponsors.length)}
          <SponsorLink
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            placement="homeList"
            sponsor={sponsor}
          >
            {sponsor.name}
          </SponsorLink>
        </span>
      ))}
    </p>
  );
}

/** One tier's sponsors under the tier's name and metal chip: large cards
    for the tiers that get one, names for the rest */
function TierGroup({
  tier,
  sponsors,
}: {
  tier: SponsorTier;
  sponsors: Sponsor[];
}) {
  const label = (
    <p className="mb-2 flex items-center gap-1.5 text-muted-foreground text-xs">
      <MetalChip tier={tier} />
      {TIER_OFFERS[tier].name}
    </p>
  );
  if (!tierHas(tier, "homeCard")) {
    return (
      <div data-sponsor-tier={tier}>
        {label}
        <NamedSponsors sponsors={sponsors} />
      </div>
    );
  }
  return (
    <div data-sponsor-tier={tier}>
      {label}
      <div className="grid gap-3 sm:grid-cols-2">
        {sponsors.map((sponsor, index) => (
          <SponsorCard
            className={cn(
              "p-5",
              // The Platinum sponsor leads with a full width card, and so
              // does a card that would end a row alone
              (tier === "header" ||
                (index === sponsors.length - 1 && sponsors.length % 2 === 1)) &&
                "sm:col-span-2"
            )}
            key={sponsor.id}
            placement="homeCard"
            sponsor={sponsor}
          />
        ))}
      </div>
    </div>
  );
}

/** Beside the heading: the link to the sponsor page where the section
    invites (only while checkout is on, since the page is hidden otherwise),
    or how many spots are taken on the sponsor page itself */
function sectionAside(invite: boolean, accepting: boolean, takenLine: string) {
  if (!invite) {
    return (
      <p className="text-muted-foreground text-xs tabular-nums">{takenLine}</p>
    );
  }
  if (!accepting) {
    return null;
  }
  return (
    <Link
      className="text-muted-foreground text-sm hover:text-foreground"
      href="/sponsor"
    >
      sponsor this site{" "}
      <span aria-hidden="true" className="t-learn-arrow">
        →
      </span>
    </Link>
  );
}

/** Every sponsor under a "sponsors" heading, grouped by tier with the
    highest first: Platinum and Gold sponsors as large cards, Silver and
    Bronze sponsors by name, and an open slot while there is one. `invite` adds the
    links to the sponsor page; the sponsor page itself leaves them out. */
export function SponsorsSection({
  invite = true,
  className,
}: {
  invite?: boolean;
  className?: string;
}) {
  const { data } = useSponsors();
  if (!data) {
    return null;
  }
  const open = invite ? openLine(data) : null;
  if (data.sponsors.length === 0 && !open) {
    return null;
  }
  const taken = data.sponsors.length;
  const total = SPONSOR_TIERS.reduce((sum, t) => sum + data.slots[t].total, 0);
  const groups = SPONSOR_TIERS.map((tier) => ({
    tier,
    sponsors: data.sponsors.filter((s) => s.tier === tier),
  })).filter((group) => group.sponsors.length > 0);

  return (
    <section
      aria-labelledby="sponsors-title"
      className={cn("space-y-4", className)}
      data-sponsor-slot="list"
    >
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h3 className="font-semibold" id="sponsors-title">
          sponsors
        </h3>
        {sectionAside(
          invite,
          data.accepting,
          `${taken} of ${total} spots taken`
        )}
      </div>
      {groups.map((group) => (
        <TierGroup
          key={group.tier}
          sponsors={group.sponsors}
          tier={group.tier}
        />
      ))}
      {open ? <OpenSlot line={open} title="Your brand here" /> : null}
    </section>
  );
}
