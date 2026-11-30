/* Colour lists more than one chapter uses. */

type Rgb = [number, number, number];

/** The stops of the 2026 gradient as RGB, for the Distortion Waves */
export const WAVE_PALETTE = {
  colors: [
    [255, 184, 87],
    [255, 80, 173],
    [224, 54, 255],
    [115, 126, 255],
    [62, 241, 255],
    [105, 255, 160],
    [210, 255, 80],
  ] as Rgb[],
  ahead: [255, 80, 173] as Rgb,
  behind: [62, 241, 255] as Rgb,
};

/** The spot inks in the order a list cycles through them, one per item */
export const INK_CYCLE = [
  "var(--amber)",
  "var(--pink)",
  "var(--cyan)",
  "var(--lime)",
  "var(--magenta)",
  "var(--green)",
  "var(--indigo)",
];

/** The ink of the i-th item of a list */
export const cycleInk = (i: number) => INK_CYCLE[i % INK_CYCLE.length];
