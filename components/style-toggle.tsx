"use client";

import { useSiteStyle } from "@/hooks/use-site-style";
import { type SiteStyle, STYLE_NAMES } from "@/lib/site-style";
import { Button } from "./ui/button";

const SWATCH: Record<SiteStyle, string> = {
  // The year's inks
  y2k: "conic-gradient(from 200deg in oklch, oklch(0.831 0.139 72), oklch(0.699 0.226 351.9), oklch(0.649 0.189 276), oklch(0.878 0.138 202.9), oklch(0.938 0.2 122.8), oklch(0.831 0.139 72))",
  // Two greys
  classic:
    "conic-gradient(from 200deg, oklch(0.92 0.004 286) 0 50%, oklch(0.45 0.016 286) 0 100%)",
};

/** Flips the whole site between the Y2K and the Classic style. The swatch
    shows the style in use. */
export function StyleToggle() {
  const [style, setStyle] = useSiteStyle();
  const next: SiteStyle = style === "y2k" ? "classic" : "y2k";
  return (
    <Button
      aria-label={`Style: ${STYLE_NAMES[style]}. Switch to ${STYLE_NAMES[next]}.`}
      data-site-chrome="button"
      onClick={() => setStyle(next)}
      title={`Style: ${STYLE_NAMES[style]}`}
      variant="ghost"
    >
      <span
        aria-hidden="true"
        className="block size-4 rounded-full"
        style={{
          background: SWATCH[style],
          boxShadow:
            "inset 0 0 0 1.5px color-mix(in oklch, currentColor 35%, transparent)",
        }}
      />
    </Button>
  );
}
