"use client";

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

export function PageTransition({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();

  return (
    <GlimmProvider
      brightness={resolvedTheme === "dark" ? DARK_BRIGHTNESS : 1}
      palette="prism"
    >
      <SweepLinks />
      {children}
    </GlimmProvider>
  );
}
