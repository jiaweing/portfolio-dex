import { type SponsorTier, TIER_OFFERS } from "@/lib/sponsor-tiers";
import { cn } from "@/lib/utils";
import "./metal.css";

/* The small parts that carry a tier's metal around the site: the chip, and
   a tier's name with its chip. The big plate is in metal-plate.tsx. */

/** A small tab of a tier's metal, to sit beside its name */
export function MetalChip({
  tier,
  className,
}: {
  tier: SponsorTier;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("metal-chip", className)}
      data-metal={TIER_OFFERS[tier].metal}
    />
  );
}

/** "Platinum" with its chip in front, kept on one line */
export function TierName({
  tier,
  className,
}: {
  tier: SponsorTier;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap align-baseline",
        className
      )}
    >
      <MetalChip tier={tier} />
      {TIER_OFFERS[tier].name}
    </span>
  );
}
