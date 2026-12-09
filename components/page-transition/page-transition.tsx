"use client";

import { accentChain } from "glimm";
import { GlimmProvider } from "glimm/next";
import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import { SweepLinks } from "./sweep-links";

/* The page transition: glimm's shader band (glimm.dev, MIT) sweeps across
   the screen when the page changes, and the new page appears behind it.
   The band costs nothing until the first sweep, and visitors who ask for
   reduced motion get the new page at once with no band. */

/** The band reads as harsh white on a dark page, so it is dimmed there */
const DARK_BRIGHTNESS = 0.85;
// The band takes the warm run of the 2026 accent: lime, amber, then pink.
// Three neighbours are as much as glimm can blend cleanly, and the purples
// are left out on purpose.
const BAND = accentChain(["#D2FF50", "#FFB857", "#FF50AD"]);
/** The band leans this many degrees off upright, so it cuts across the
    screen on a slant instead of a straight wipe. The tilt option comes from
    our patch on glimm 0.4.2 (patches/glimm@0.4.2.patch). */
const TILT = 22;

export function PageTransition({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();

  return (
    <GlimmProvider
      brightness={resolvedTheme === "dark" ? DARK_BRIGHTNESS : 1}
      palette={BAND}
      tilt={TILT}
    >
      <SweepLinks />
      {children}
    </GlimmProvider>
  );
}
