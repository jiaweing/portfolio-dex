/* The colours of the estate outside, for each hour of the sky. */

import type { Color } from "three";
import type { SkyPhase } from "../../season";
import { oklch } from "../kit";

/* ---------- Colour ---------- */

export type EstateTone =
  | "block"
  | "shade"
  | "roof"
  | "glass"
  | "leaf"
  | "leafLight"
  | "trunk"
  | "ground"
  | "reveal"
  | "snow"
  | "panel"
  /* The common corridor outside the door: its floor tiles and the lines
     between them, the low wall along its edge and the railing on it. After
     dark the corridor's own lights are on, so these stay light. */
  | "tile"
  | "grout"
  | "parapet"
  | "rail";

export interface EstateLook {
  tones: Record<EstateTone, Color>;
  /** What everything fades toward with distance */
  haze: Color;
  lit: Color;
  /** How many windows are lit, 0 to 1 */
  lights: number;
  /** How bright the painted colours (the strips, the fairy lights) stay */
  dim: number;
}

export const ESTATE_LOOKS: Record<SkyPhase, EstateLook> = {
  dawn: {
    tones: {
      block: oklch(0.8, 0.06, 35),
      shade: oklch(0.66, 0.07, 320),
      roof: oklch(0.7, 0.06, 330),
      glass: oklch(0.5, 0.07, 300),
      leaf: oklch(0.42, 0.08, 165),
      leafLight: oklch(0.56, 0.1, 140),
      trunk: oklch(0.34, 0.04, 40),
      ground: oklch(0.5, 0.08, 160),
      reveal: oklch(0.8, 0.04, 40),
      snow: oklch(0.94, 0.03, 30),
      panel: oklch(0.42, 0.09, 270),
      tile: oklch(0.74, 0.03, 40),
      grout: oklch(0.62, 0.03, 40),
      parapet: oklch(0.82, 0.04, 40),
      rail: oklch(0.42, 0.05, 165),
    },
    haze: oklch(0.72, 0.09, 335),
    lit: oklch(0.9, 0.12, 80),
    lights: 0.12,
    dim: 0.85,
  },
  day: {
    tones: {
      block: oklch(0.97, 0.018, 88),
      shade: oklch(0.86, 0.03, 250),
      roof: oklch(0.83, 0.025, 250),
      glass: oklch(0.56, 0.1, 245),
      leaf: oklch(0.55, 0.13, 148),
      leafLight: oklch(0.7, 0.15, 135),
      trunk: oklch(0.42, 0.05, 50),
      ground: oklch(0.66, 0.13, 145),
      reveal: oklch(0.93, 0.03, 88),
      snow: oklch(0.99, 0.005, 240),
      panel: oklch(0.45, 0.12, 255),
      tile: oklch(0.83, 0.02, 75),
      grout: oklch(0.7, 0.02, 75),
      parapet: oklch(0.93, 0.025, 88),
      rail: oklch(0.5, 0.07, 165),
    },
    haze: oklch(0.82, 0.07, 228),
    lit: oklch(0.56, 0.1, 245),
    lights: 0,
    dim: 1,
  },
  dusk: {
    tones: {
      block: oklch(0.56, 0.09, 320),
      shade: oklch(0.42, 0.08, 300),
      roof: oklch(0.46, 0.08, 305),
      glass: oklch(0.33, 0.06, 295),
      leaf: oklch(0.32, 0.07, 185),
      leafLight: oklch(0.42, 0.08, 160),
      trunk: oklch(0.26, 0.04, 320),
      ground: oklch(0.34, 0.07, 200),
      reveal: oklch(0.5, 0.07, 320),
      snow: oklch(0.8, 0.06, 330),
      panel: oklch(0.3, 0.08, 280),
      tile: oklch(0.66, 0.04, 60),
      grout: oklch(0.54, 0.04, 50),
      parapet: oklch(0.72, 0.05, 60),
      rail: oklch(0.34, 0.05, 165),
    },
    haze: oklch(0.56, 0.14, 335),
    lit: oklch(0.9, 0.13, 82),
    lights: 0.35,
    dim: 0.7,
  },
  night: {
    tones: {
      block: oklch(0.34, 0.05, 282),
      shade: oklch(0.26, 0.045, 280),
      roof: oklch(0.29, 0.045, 280),
      glass: oklch(0.21, 0.035, 280),
      leaf: oklch(0.23, 0.045, 220),
      leafLight: oklch(0.31, 0.055, 200),
      trunk: oklch(0.18, 0.02, 280),
      ground: oklch(0.24, 0.05, 230),
      reveal: oklch(0.33, 0.05, 290),
      snow: oklch(0.8, 0.035, 280),
      panel: oklch(0.2, 0.05, 270),
      tile: oklch(0.62, 0.035, 85),
      grout: oklch(0.5, 0.03, 80),
      parapet: oklch(0.7, 0.04, 88),
      rail: oklch(0.3, 0.04, 165),
    },
    haze: oklch(0.34, 0.09, 295),
    lit: oklch(0.9, 0.13, 85),
    lights: 0.5,
    dim: 0.5,
  },
};

/** The strip of colour up the side of each block */
export const STRIPS = [
  oklch(0.74, 0.12, 200),
  oklch(0.8, 0.13, 70),
  oklch(0.72, 0.15, 350),
  oklch(0.76, 0.13, 150),
  oklch(0.7, 0.14, 290),
];
/** Fairy lights, in December */
export const BULBS = [
  oklch(0.86, 0.17, 85),
  oklch(0.7, 0.22, 25),
  oklch(0.82, 0.16, 160),
  oklch(0.78, 0.13, 220),
];
