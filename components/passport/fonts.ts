import { Fraunces, Mrs_Saint_Delafield } from "next/font/google";
import { body } from "@/components/wrapped-2026/fonts";

// The passport's own voices: a soft old-style serif for everything printed,
// a signature hand for the bearer, and the site's grotesque, set narrow, for
// the rubber stamps and the boarding pass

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

export const PASSPORT_FONTS = [
  serif.variable,
  signature.variable,
  body.variable,
];
