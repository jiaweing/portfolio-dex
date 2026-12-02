"use client";

import Link from "next/link";
import { useState } from "react";
import { useSponsors } from "@/components/sponsors/sponsor-api";
import { SponsorCard } from "@/components/sponsors/sponsor-card";
import { SPONSOR_OFFER } from "@/lib/sponsor-config";
import { cn } from "@/lib/utils";

/* Where the ads show: one under each blog post, all of them on the landing
   page and on the sponsor page. They are fetched in the browser, so an ad
   appears the moment it is paid for, without a rebuild. Until the answer is
   in, and when sponsoring is switched off, the slots draw nothing. */

const PRICE = `$${SPONSOR_OFFER.priceUsd} a month`;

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

/** The slot under a blog post: one sponsor, a different one on each visit
    when there are several, or the invitation while every slot is free */
export function PostSponsor() {
  const { data } = useSponsors();
  // One draw per page view, shared fairly between the sponsors
  const [draw] = useState(() => Math.random());
  if (!data || (data.sponsors.length === 0 && !data.accepting)) {
    return null;
  }
  const { sponsors, slots } = data;
  const sponsor = sponsors[Math.floor(draw * sponsors.length)];

  return (
    <aside aria-label="Sponsor" data-sponsor-slot="post">
      <div className="mb-2 flex items-baseline justify-between gap-3 text-muted-foreground text-xs">
        <span>{sponsor ? "sponsored by" : "sponsor"}</span>
        {sponsor && slots.open > 0 ? (
          <Link className="hover:text-foreground" href="/sponsor">
            your ad here →
          </Link>
        ) : null}
      </div>
      {sponsor ? (
        <SponsorCard sponsor={sponsor} />
      ) : (
        <OpenSlot
          line={`Your name, line and link under every post, ${PRICE}.`}
          title="Sponsor this blog"
        />
      )}
    </aside>
  );
}

/** Every sponsor under a "sponsors" heading, and the open slot while there
    is one. `invite` adds the links to the sponsor page; the sponsor page
    itself leaves them out. */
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
  const { sponsors, slots } = data;
  const offer = invite && slots.open > 0;
  if (sponsors.length === 0 && !offer) {
    return null;
  }

  return (
    <section
      aria-labelledby="sponsors-title"
      className={className}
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
            {sponsors.length} of {slots.total} slots taken
          </p>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {sponsors.map((sponsor) => (
          <SponsorCard key={sponsor.id} sponsor={sponsor} />
        ))}
        {offer ? (
          <OpenSlot
            line={`${slots.open} of ${slots.total} slots open, ${PRICE}.`}
            title="Your brand here"
          />
        ) : null}
      </div>
    </section>
  );
}
