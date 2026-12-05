"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useSponsors } from "@/components/sponsors/sponsor-api";
import { SponsorLink } from "@/components/sponsors/sponsor-card";
import { Favicon } from "@/components/ui/Favicon";
import { type AdInput, adHost, type Sponsor } from "@/lib/sponsor-config";
import { tierPrice } from "@/lib/sponsor-tiers";
import { useSiteBar } from "@/lib/use-site-bar";
import { cn } from "@/lib/utils";

/* The Platinum tier: one slim bar across the top of every page, under the
   site's announcement bar. It shows the Platinum sponsor, or offers the spot
   while there is none. The Wrapped pages are full screen
   stories, so they carry no bar. */

const BAR =
  "group mx-auto flex h-9 w-full max-w-2xl items-center justify-center gap-2 px-4 text-xs sm:text-sm";

function BarBody({ ad }: { ad: AdInput }) {
  return (
    <>
      <span className="shrink-0 text-muted-foreground">sponsored by</span>
      <Favicon
        className="h-4 w-4 shrink-0"
        fallback={ad.name.charAt(0) || "?"}
        url={ad.url}
      />
      <span className="shrink-0 font-medium text-foreground">
        {ad.name || "Your name"}
      </span>
      {ad.tagline ? (
        <span className="hidden min-w-0 truncate text-muted-foreground sm:inline">
          {ad.tagline}
        </span>
      ) : (
        <span className="hidden text-muted-foreground sm:inline">
          {adHost(ad.url)}
        </span>
      )}
    </>
  );
}

/** The bar as it will look, for the form's preview */
export function HeaderBarPreview({ ad }: { ad: AdInput }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-muted/40">
      <div className={BAR}>
        <BarBody ad={ad} />
      </div>
    </div>
  );
}

/** The bar for one sponsor. It counts as a site bar, so the fixed header
    controls move down below it. */
function LiveBar({ sponsor }: { sponsor: Sponsor }) {
  const ref = useRef<HTMLElement>(null);
  useSiteBar(ref);
  return (
    <aside
      aria-label="Sponsor"
      className="relative z-[101] bg-muted/40"
      data-sponsor-slot="header"
      ref={ref}
    >
      <SponsorLink
        className={cn(BAR, "hover:text-foreground")}
        placement="header"
        sponsor={sponsor}
      >
        <BarBody ad={sponsor} />
        <ArrowUpRight
          aria-hidden
          className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
        />
      </SponsorLink>
    </aside>
  );
}

const HEADER_BOOK = "/sponsor?tier=header#book";

/** The bar while the Platinum spot is free: the invitation to take it, shown
    where the ad would run */
function OpenBar() {
  const ref = useRef<HTMLElement>(null);
  useSiteBar(ref);
  return (
    <aside
      aria-label="Sponsor"
      className="relative z-[101] bg-muted/40"
      data-sponsor-slot="header-open"
      ref={ref}
    >
      <Link className={cn(BAR, "hover:text-foreground")} href={HEADER_BOOK}>
        <span className="shrink-0 text-muted-foreground">
          this spot is open
        </span>
        <span className="shrink-0 font-medium text-foreground">
          Your brand here
        </span>
        <span className="hidden text-muted-foreground sm:inline">
          on every page, {tierPrice("header")}
        </span>
        <ArrowRight
          aria-hidden
          className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
        />
      </Link>
    </aside>
  );
}

/** The bar, mounted once in the root layout. The tier has one spot; should
    two payments ever land on it at once, both sponsors paid for the bar, so
    they share it: each visit shows one of them. While the spot is free and
    the site takes payments, the bar offers it instead. */
export function HeaderSponsor() {
  const pathname = usePathname();
  const { data } = useSponsors();
  // One draw per visit
  const [draw] = useState(() => Math.random());
  if (!data || pathname.startsWith("/2026")) {
    return null;
  }
  const paid = data.sponsors.filter((s) => s.tier === "header");
  const sponsor = paid[Math.floor(draw * paid.length)];
  if (sponsor) {
    return <LiveBar sponsor={sponsor} />;
  }
  // The sponsor page is where the spot is bought, so it carries no offer
  const open = data.accepting && data.slots.header.open > 0;
  return open && pathname !== "/sponsor" ? <OpenBar /> : null;
}
