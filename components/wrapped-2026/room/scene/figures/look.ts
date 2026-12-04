import type { Color } from "three";
import { oklch } from "../kit";

/** How a figure stands, and what it holds */
export type Stance = "stand" | "sit" | "perch";
export type Prop = "none" | "cup" | "laptop" | "wave" | "light" | "pad";

/** A figure's slouch: a whole-body lean from the feet, the upper body
    settling a little from the hips, and the head tipped to one side */
export interface Slouch {
  yaw: number;
  roll: number;
  pitch: number;
  lift: number;
  body: [number, number];
  nod: [number, number];
}

export interface Look {
  skin: Color;
  skinShade: Color;
  hair: Color;
  shirt: Color;
  collar: Color;
  legs: Color;
  pocket: Color;
  shoes: Color;
  sole: Color;
  laces: Color;
  frames: Color;
  white: Color;
  iris: Color;
  pupil: Color;
  lid: Color;
  mouth: Color;
  teeth: Color;
  tongue: Color;
}

export const LOOK: Look = {
  skin: oklch(0.8, 0.075, 58),
  skinShade: oklch(0.72, 0.08, 45),
  hair: oklch(0.19, 0.012, 270),
  shirt: oklch(0.23, 0.01, 285),
  collar: oklch(0.3, 0.01, 285),
  legs: oklch(0.8, 0.035, 85),
  pocket: oklch(0.74, 0.04, 82),
  shoes: oklch(0.97, 0.005, 90),
  sole: oklch(0.93, 0.01, 85),
  laces: oklch(0.86, 0.012, 250),
  frames: oklch(0.26, 0.008, 270),
  white: oklch(0.98, 0.005, 90),
  iris: oklch(0.42, 0.075, 55),
  pupil: oklch(0.16, 0.02, 40),
  lid: oklch(0.3, 0.04, 40),
  mouth: oklch(0.34, 0.1, 20),
  teeth: oklch(0.98, 0.005, 90),
  tongue: oklch(0.66, 0.13, 18),
};

export const GOLD = oklch(0.84, 0.15, 86);
export const GOLD_DEEP = oklch(0.7, 0.14, 76);
export const GOLD_DARK = oklch(0.55, 0.11, 70);
export const GOLD_LOOK: Look = {
  skin: GOLD,
  skinShade: GOLD_DEEP,
  hair: GOLD_DEEP,
  shirt: GOLD_DEEP,
  collar: GOLD,
  legs: GOLD,
  pocket: GOLD_DEEP,
  shoes: GOLD,
  sole: GOLD_DEEP,
  laces: GOLD_DEEP,
  frames: GOLD_DARK,
  white: GOLD,
  iris: GOLD_DEEP,
  pupil: GOLD_DARK,
  lid: GOLD_DARK,
  mouth: GOLD_DARK,
  teeth: GOLD,
  tongue: GOLD_DEEP,
};
