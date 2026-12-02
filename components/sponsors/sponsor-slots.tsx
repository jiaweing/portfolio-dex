"use client";

import Link from "next/link";
import { useState } from "react";
import { useSponsors } from "@/components/sponsors/sponsor-api";
import { SponsorCard, SponsorLink } from "@/components/sponsors/sponsor-card";
import type { Sponsor, SponsorList } from "@/lib/sponsor-config";
import {
  postWeight,
  SPONSOR_TIERS,
  TIER_OFFERS,
  tierHas,
  tierPrice,
} from "@/lib/sponsor-tiers";
import { cn } from "@/lib/utils";

/* Where the ads show, besides the header bar: the sponsors section right
   under the intro on the home page (and on the sponsor page), and one sponsor under each
   blog post. They are fetched in the browser, so an ad appears the moment
   it is paid for, without a rebuild. Until the answer is in, and when
   sponsoring is switched off, the slots draw nothing. */

/** An empty slot: the invitation to take it */
function OpenSlot({
  title,
  line,
  className,
}: {
  title: string;
  line: string;
  className?: string;
}) {
  return (
    <Link
      className={cn(
        "group flex items-center gap-3 rounded-2xl border border-border border-dashed p-4 text-left transition-colors hover:bg-muted/30",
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

/** "Header and Blog spots open, from $29 a month", or null when all full */
function openLine(list: SponsorList) {
  const open = SPONSOR_TIERS.filter((tier) => list.slots[tier].open > 0);
  if (!list.accepting || open.length === 0) {
    return null;
  }
  const names = open.map((tier) => TIER_OFFERS[tier].name);
  const listed =
    names.length > 1
      ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
      : names[0];
  const cheapest = Math.min(...open.map((tier) => TIER_OFFERS[tier].priceUsd));
  return `${listed} spots open, from $${cheapest} a month.`;
}

/** One sponsor for a blog post, picked with odds by tier price, so a Header
    sponsor shows under posts more often than a Blog one */
function pickForPost(sponsors: Sponsor[], draw: number) {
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

/** The slot under a blog post: one sponsor, a different one on each visit
    when there are several, or the invitation while there is none */
export function PostSponsor() {
  const { data } = useSponsors();
  // One draw per page view
  const [draw] = useState(() => Math.random());
  if (!data || (data.sponsors.length === 0 && !data.accepting)) {
    return null;
  }
  const sponsor = pickForPost(data.sponsors, draw);
  const invite = data.accepting && data.slots.post.open > 0;

  return (
    <aside aria-label="Sponsor" data-sponsor-slot="post">
      <div className="mb-2 flex items-baseline justify-between gap-3 text-muted-foreground text-xs">
        <span>{sponsor ? "sponsored by" : "sponsor"}</span>
        {sponsor && invite ? (
          <Link className="hover:text-foreground" href="/sponsor">
            your ad here →
          </Link>
        ) : null}
      </div>
      {sponsor ? (
        <SponsorCard placement="post" sponsor={sponsor} />
      ) : (
        <OpenSlot
          line={`Your name, line and link under every post, ${tierPrice("post")}.`}
          title="Sponsor this blog"
        />
      )}
    </aside>
  );
}

/** Blog sponsors by name: a quiet line under the large cards */
function NamedSponsors({ sponsors }: { sponsors: Sponsor[] }) {
  return (
    <p className="text-muted-foreground text-sm leading-relaxed">
      Also backed by{" "}
      {sponsors.map((sponsor, index) => (
        <span key={sponsor.id}>
          <SponsorLink
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            placement="homeList"
            sponsor={sponsor}
          >
            {sponsor.name}
          </SponsorLink>
          {index < sponsors.length - 1 ? ", " : "."}
        </span>
      ))}
    </p>
  );
}

/** Every sponsor under a "sponsors" heading: Header and Home sponsors as
    large cards, Blog sponsors by name, and an open slot while there is one.
    `invite` adds the links to the sponsor page; the sponsor page itself
    leaves them out. */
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
  const cards = data.sponsors.filter((s) => tierHas(s.tier, "homeCard"));
  const named = data.sponsors.filter((s) => tierHas(s.tier, "homeList"));
  const open = invite ? openLine(data) : null;
  if (data.sponsors.length === 0 && !open) {
    return null;
  }
  const taken = data.sponsors.length;
  // Cards that take half a row
  const halves = cards.filter((s) => s.tier !== "header").length;
  const total = SPONSOR_TIERS.reduce((sum, t) => sum + data.slots[t].total, 0);

  return (
    <section
      aria-labelledby="sponsors-title"
      className={cn("space-y-3", className)}
      data-sponsor-slot="list"
    >
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h3 className="font-semibold" id="sponsors-title">
          sponsors
        </h3>
        {invite ? (
          <Link
            className="text-muted-foreground text-sm hover:text-foreground"
            href="/sponsor"
          >
            sponsor this site →
          </Link>
        ) : (
          <p className="text-muted-foreground text-xs tabular-nums">
            {taken} of {total} spots taken
          </p>
        )}
      </div>
      {cards.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map((sponsor, index) => (
            <SponsorCard
              className={cn(
                "p-5",
                // The Header sponsor leads with a full width card, and so
                // does a card that would end a row alone
                (sponsor.tier === "header" ||
                  (index === cards.length - 1 && halves % 2 === 1)) &&
                  "sm:col-span-2"
              )}
              key={sponsor.id}
              placement="homeCard"
              sponsor={sponsor}
            />
          ))}
        </div>
      ) : null}
      {named.length > 0 ? <NamedSponsors sponsors={named} /> : null}
      {open ? <OpenSlot line={open} title="Your brand here" /> : null}
    </section>
  );
}
