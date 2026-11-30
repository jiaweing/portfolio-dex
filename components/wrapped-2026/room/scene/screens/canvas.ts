import { CanvasTexture, SRGBColorSpace } from "three";
import type { SkyPhase } from "../../season";
import { css, LCH } from "../palette";

/* The shared pieces every picture in the room is drawn with: the page's own
   inks, a canvas, its texture, and a screen that can be redrawn part way. */

export interface Fonts {
  display: string;
  body: string;
  hand: string;
}

/** Paints over the window's view, in the sky's own 300 by 326 space */
export type SkyGuest = (ctx: Ctx, phase: SkyPhase) => void;

export interface Screen {
  tex: CanvasTexture;
  draw: (p: number) => void;
}

export const P = {
  ink: css(LCH.ink),
  ink2: css(LCH.ink2),
  ink3: "oklch(0.32 0.024 62)",
  paper: css(LCH.paper),
  paper2: css(LCH.paper2),
  paper3: css(LCH.paper3),
  amber: css(LCH.amber),
  pink: css(LCH.pink),
  magenta: css(LCH.magenta),
  indigo: css(LCH.indigo),
  cyan: css(LCH.cyan),
  green: css(LCH.green),
  lime: css(LCH.lime),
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

/** A filled circle */
export function fillDisc(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
