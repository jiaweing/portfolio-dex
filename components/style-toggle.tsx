"use client";

import { useSiteStyle } from "@/hooks/use-site-style";
import { type SiteStyle, STYLE_NAMES } from "@/lib/site-style";
import { Button } from "./ui/button";

const SWATCH: Record<SiteStyle, string> = {
  // The year's inks on a wide strip that drifts, so the dot shows a couple
  // of them at a time rather than the whole rainbow at once
  wrapped: "site-style-swatch",
  // Two greys
  classic:
    "[background:conic-gradient(from_200deg,oklch(0.92_0.004_286)_0_50%,oklch(0.45_0.016_286)_0_100%)]",
};

/** Flips the whole site between the Y2K and the Classic style. The swatch
    shows the style in use. */
export function StyleToggle() {
  const [style, setStyle] = useSiteStyle();
  const next: SiteStyle = style === "wrapped" ? "classic" : "wrapped";
  return (
    <Button
      aria-label={`Style: ${STYLE_NAMES[style]}. Switch to ${STYLE_NAMES[next]}.`}
      data-cuelume-toggle=""
      data-site-chrome="button"
      onClick={() => setStyle(next)}
      title={`Style: ${STYLE_NAMES[style]}`}
      variant="ghost"
    >
      <span
        aria-hidden="true"
        className={`block size-4 rounded-full ${SWATCH[style]}`}
        style={{
          boxShadow:
            "inset 0 0 0 1.5px color-mix(in oklch, currentColor 35%, transparent)",
        }}
      />
    </Button>
  );
}
