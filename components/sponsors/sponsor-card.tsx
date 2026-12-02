"use client";

import { ArrowUpRight } from "lucide-react";
import { usePlausible } from "next-plausible";
import { Favicon } from "@/components/ui/Favicon";
import { type AdInput, adHost } from "@/lib/sponsor-config";
import { cn } from "@/lib/utils";

/* One sponsor's ad: their site icon, name, line and link. The same card is
   the live ad, the preview in the form and the entry in the sponsor list. */

const CARD =
  "group flex items-center gap-3 rounded-2xl bg-muted/30 p-4 text-left transition-colors";

function CardBody({ ad }: { ad: AdInput }) {
  const host = adHost(ad.url);
  return (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center">
        <Favicon
          className="h-9 w-9"
          fallback={ad.name.charAt(0) || "?"}
          url={ad.url}
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate font-medium text-foreground text-sm">
            {ad.name || "Your name"}
          </span>
          {host ? (
            <span className="shrink-0 text-muted-foreground text-xs">
              {host}
            </span>
          ) : null}
        </span>
        {ad.tagline ? (
          <span className="mt-0.5 line-clamp-2 block text-muted-foreground text-sm leading-snug">
            {ad.tagline}
          </span>
        ) : null}
      </span>
    </>
  );
}

/** A link to a sponsor's site: marked as paid for search engines, opened in
    a new tab, and counted in Plausible as a "Sponsor Click" with the place
    it was clicked */
export function SponsorLink({
  sponsor,
  placement,
  className,
  children,
}: {
  sponsor: AdInput;
  placement: string;
  className?: string;
  children: React.ReactNode;
}) {
  const plausible = usePlausible();
  return (
    <a
      className={className}
      href={sponsor.url}
      onClick={() =>
        plausible("Sponsor Click", {
          props: { sponsor: adHost(sponsor.url), placement },
        })
      }
      rel="sponsored nofollow noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}

/** A live ad: opens the sponsor's site in a new tab */
export function SponsorCard({
  sponsor,
  placement,
  className,
}: {
  sponsor: AdInput;
  placement: string;
  className?: string;
}) {
  return (
    <SponsorLink
      className={cn(CARD, "hover:bg-muted/50", className)}
      placement={placement}
      sponsor={sponsor}
    >
      <CardBody ad={sponsor} />
      <ArrowUpRight
        aria-hidden
        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
      />
    </SponsorLink>
  );
}

/** The same card with nothing to click: the preview while writing an ad */
export function SponsorCardPreview({
  ad,
  className,
}: {
  ad: AdInput;
  className?: string;
}) {
  return (
    <div className={cn(CARD, className)}>
      <CardBody ad={ad} />
    </div>
  );
}
