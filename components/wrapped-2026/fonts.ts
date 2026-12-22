import { Bricolage_Grotesque, Gochi_Hand } from "next/font/google";
import localFont from "next/font/local";

// The three voices of the 2026 page: a heavy display face for the logo and
// the big numbers, a grotesque with a width axis for everything you read,
// and a marker hand for notes in the margin

// The display face is Dela Gothic One, a Japanese font, kept here as its
// Latin part only (font-files/, with its licence). Taken from Google it
// came with a rule for each of its 120 or so slices of Japanese, 30 KB of
// styles that every page waited on before it could draw, for letters the
// site never prints. Anything outside Latin falls back to the next font.
export const display = localFont({
  src: "./font-files/dela-gothic-one-latin.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-u26-display",
  display: "swap",
});

export const body = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-u26-body",
  display: "swap",
});

// Only short notes in the margin use it, so it is not preloaded: every page
// waited for its 20 KB ahead of the styles that let it draw.
export const hand = Gochi_Hand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-u26-hand",
  display: "swap",
  preload: false,
});

/** The class names that set the three faces' CSS variables, in this order */
export const FONT_CLASSES = [display.variable, body.variable, hand.variable];
