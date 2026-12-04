import { Alegreya_Sans, Fraunces, Mrs_Saint_Delafield } from "next/font/google";
import { body } from "@/components/wrapped-2026/fonts";

// The passport's own voices: a soft old-style serif for everything printed,
// a signature hand for the bearer, the site's grotesque, set narrow, for the
// rubber stamps and the boarding pass, and a heavy humanist sans for the
// foil on the cover, as on a real Singapore passport

export const serif = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  style: ["normal", "italic"],
  variable: "--font-pp-serif",
  display: "swap",
});

export const signature = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pp-sign",
  display: "swap",
});

export const cover = Alegreya_Sans({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-pp-cover",
  display: "swap",
});

export const PASSPORT_FONTS = [
  serif.variable,
  signature.variable,
  cover.variable,
  body.variable,
];
