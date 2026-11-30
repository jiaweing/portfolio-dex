/* The page's own inks as OKLCH lightness, chroma and hue: the seven stops of
   the 2026 gradient, and the print's ink and paper. The room turns them
   into colours (kit.ts) and the pictures write them as CSS
   (screens/canvas.ts), so both match the stylesheet. */

export type Lch = readonly [l: number, c: number, h: number];

export const LCH = {
  amber: [0.831, 0.139, 72],
  pink: [0.699, 0.226, 351.9],
  magenta: [0.674, 0.289, 320.6],
  indigo: [0.649, 0.189, 276],
  cyan: [0.878, 0.138, 202.9],
  green: [0.896, 0.184, 152.9],
  lime: [0.938, 0.2, 122.8],
  ink: [0.2, 0.02, 62],
  ink2: [0.255, 0.022, 62],
  paper: [0.955, 0.032, 88],
  paper2: [0.915, 0.042, 86],
  paper3: [0.985, 0.016, 90],
} as const satisfies Record<string, Lch>;

/** The stops of the 2026 gradient, in order */
export const GRADIENT: Lch[] = [
  LCH.amber,
  LCH.pink,
  LCH.magenta,
  LCH.indigo,
  LCH.cyan,
  LCH.green,
  LCH.lime,
];

/** An ink as the stylesheet writes it */
export const css = ([l, c, h]: Lch) => `oklch(${l} ${c} ${h})`;
