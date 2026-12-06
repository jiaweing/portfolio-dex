import { Alegreya_Sans, Fraunces, Mrs_Saint_Delafield } from "next/font/google";
import { body } from "@/components/wrapped-2026/fonts";

// The passport's own voices: a soft old-style serif for everything printed,
// a signature hand for the bearer, the site's grotesque, set narrow, for the
// rubber stamps and the boarding pass, and a heavy humanist sans for the
// foil on the cover, as on a real Singapore passport.
// None are preloaded: the passport sits far down the home page, so its
// fonts load when it needs them instead of competing with the first paint.

export const serif = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  style: ["normal", "italic"],
  variable: "--font-pp-serif",
  display: "swap",
  preload: false,
});

export const signature = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pp-sign",
  display: "swap",
  preload: false,
});

export const cover = Alegreya_Sans({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-pp-cover",
  display: "swap",
  preload: false,
});

export const PASSPORT_FONTS = [
  serif.variable,
  signature.variable,
  cover.variable,
  body.variable,
];
