"use client";

import { MetalChip } from "@/components/sponsors/metal";
import type { SponsorList } from "@/lib/sponsor-config";
import {
  SPONSOR_TIERS,
  type SponsorTier,
  TIER_OFFERS,
} from "@/lib/sponsor-tiers";
import { cn } from "@/lib/utils";

/* The three tiers as a choice on the checkout form: the tier's metal chip
   and name, price, where the ad goes and how many spots are open. A full
   tier can't be picked. */

function spotsLine(open: number, total: number) {
  if (open === 0) {
    return "Taken";
  }
  return total === 1 ? "1 spot, open" : `${open} of ${total} open`;
}

/** The first tier with a spot open, highest first, for the form to start on */
export function firstOpenTier(list: SponsorList | undefined): SponsorTier {
  return (
    SPONSOR_TIERS.find((tier) => (list?.slots[tier].open ?? 1) > 0) ?? "post"
  );
}

export function TierPicker({
  list,
  value,
  onChange,
}: {
  list: SponsorList | undefined;
  value: SponsorTier;
  onChange: (tier: SponsorTier) => void;
}) {
  return (
    <fieldset className="grid gap-3 sm:grid-cols-3">
      <legend className="mb-2 font-medium text-sm">Tier</legend>
      {SPONSOR_TIERS.map((tier) => {
        const offer = TIER_OFFERS[tier];
        const slots = list?.slots[tier] ?? {
          open: offer.slots,
          total: offer.slots,
        };
        const full = slots.open === 0;
        const picked = value === tier;
        return (
          <label
            className={cn(
              "relative flex cursor-pointer flex-col gap-1 rounded-2xl bg-muted/30 p-4 text-left ring-1 ring-transparent transition-colors hover:bg-muted/50",
              "has-[:focus-visible]:ring-ring",
              picked && "bg-muted/60 ring-foreground/40",
              full && "cursor-not-allowed opacity-50 hover:bg-muted/30"
            )}
            data-tier={tier}
            key={tier}
          >
            <input
              checked={picked}
              className="sr-only"
              disabled={full}
              name="sponsor-tier"
              onChange={() => onChange(tier)}
              type="radio"
              value={tier}
            />
            <span className="flex items-baseline justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-sm">
                <MetalChip tier={tier} />
                {offer.name}
              </span>
              <span className="text-sm tabular-nums">
                ${offer.priceUsd}
                <span className="text-muted-foreground text-xs">/mo</span>
              </span>
            </span>
            <span className="text-muted-foreground text-xs leading-snug">
              {offer.summary}
            </span>
            <span className="mt-1 text-muted-foreground text-xs tabular-nums">
              {spotsLine(slots.open, slots.total)}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
