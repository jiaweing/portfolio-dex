import { CanvasTexture, SRGBColorSpace } from "three";
import type { SkyPhase } from "../../season";

/* The shared pieces every picture in the room is drawn with: the page's own
   inks, a canvas, its texture, and a screen that can be redrawn part way. */

export interface Fonts {
  display: string;
  body: string;
  hand: string;
}

/** Paints over the window's view, in the sky's own 300 by 326 space */
export type SkyGuest = (ctx: CanvasRenderingContext2D, phase: SkyPhase) => void;

export interface Screen {
  tex: CanvasTexture;
  draw: (p: number) => void;
}

export const P = {
  ink: "oklch(0.2 0.02 62)",
  ink2: "oklch(0.255 0.022 62)",
  ink3: "oklch(0.32 0.024 62)",
  paper: "oklch(0.955 0.032 88)",
  paper2: "oklch(0.915 0.042 86)",
  paper3: "oklch(0.985 0.016 90)",
  amber: "oklch(0.831 0.139 72)",
  pink: "oklch(0.699 0.226 351.9)",
  magenta: "oklch(0.674 0.289 320.6)",
  indigo: "oklch(0.649 0.189 276)",
  cyan: "oklch(0.878 0.138 202.9)",
  green: "oklch(0.896 0.184 152.9)",
  lime: "oklch(0.938 0.2 122.8)",
};
export const INKS = [
  P.amber,
  P.pink,
  P.cyan,
  P.lime,
  P.magenta,
  P.green,
  P.indigo,
];
export const LEVELS = [
  P.ink3,
  "oklch(0.46 0.1 135)",
  "oklch(0.63 0.15 130)",
  "oklch(0.8 0.19 126)",
  P.lime,
];

export const nf = new Intl.NumberFormat("en-US");
export type Ctx = CanvasRenderingContext2D;

/** The page's three faces, as canvas font strings at a given size */
export interface Type {
  display: (px: number) => string;
  body: (px: number, weight?: number) => string;
  hand: (px: number) => string;
}

export function typefaces(fonts: Fonts): Type {
  const display = (px: number) => `${px}px ${fonts.display}, sans-serif`;
  const body = (px: number, weight = 700) =>
    `${weight} ${px}px ${fonts.body}, sans-serif`;
  const hand = (px: number) => `${px}px ${fonts.hand}, cursive`;
  return { display, body, hand };
}

export function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const ctx = el.getContext("2d");
  if (!ctx) {
    throw new Error("No 2D canvas");
  }
  return [el, ctx] as const;
}

export function texture(el: HTMLCanvasElement) {
  const tex = new CanvasTexture(el);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function screen(
  w: number,
  h: number,
  paint: (ctx: Ctx, p: number) => void
): Screen {
  const [el, ctx] = canvas(w, h);
  const tex = texture(el);
  const draw = (p: number) => {
    ctx.clearRect(0, 0, w, h);
    paint(ctx, p);
    tex.needsUpdate = true;
  };
  draw(1);
  return { tex, draw };
}

export function round(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
