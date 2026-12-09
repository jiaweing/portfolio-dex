import { INK } from "@/components/arc/signature-pad/ink";
import {
  strokeOutlinePath,
  strokePath,
} from "@/components/arc/signature-pad/stroke-outline";
import { MONTH_SHORT } from "@/lib/format";
import type { GuestbookEntry } from "@/lib/guestbook";
import { SIG_WIDTH, type Spot } from "@/lib/guestbook-layout";
import type { Pen } from "../../book-pages";
import { type Ctx, P } from "./canvas";

/* One signature on a page of the guestbook, measured and inked the way the
   guestbook page measures and inks it: as wide as SIG_WIDTH of the page,
   two wide to one high, its middle on the spot it was put. The book's
   pointer and its camera read the same boxes, so what is drawn is what
   can be picked up and what the view comes in on. */

/** One page, in canvas pixels */
export const PAGE = { w: 1024, h: 1280 };
/** A signature's ink, two wide to one high, as on the guestbook page */
export const SIG = SIG_WIDTH * PAGE.w;
export const INK_H = SIG / 2;
/** The caption under the ink: the name, the gap under it, the number */
export const NAME_H = 48;
export const GAP = 10;
export const NO_H = 26;
/** The signing pad's own space: the pen writes across one signature's ink */
const PAD = { w: 600, h: 300 };
/** Canvas pixels to one pad unit */
const PAD_PX = SIG / PAD.w;

/** How tall a signature is with its caption, in canvas pixels: a line for
    the name when it has one (or is yours), and one for its number */
export const blockH = (named: boolean) =>
  INK_H + (named ? NAME_H + GAP : 0) + NO_H;

/** Where a signature is on its page, as fractions of the page: the whole of
    it with its caption, its middle on its spot. The book uses it to bring
    the spot being signed up to the visitor and to pick up your own. */
export function sigArea(spot: Spot, named: boolean) {
  const w = SIG / PAGE.w;
  const h = blockH(named) / PAGE.h;
  return { x: spot.x - w / 2, y: spot.y - h / 2, w, h };
}

/** Where the ink goes in a signature being signed, as fractions of the
    page: the pen is only put down inside it */
export function inkArea(spot: Spot) {
  const area = sigArea(spot, true);
  return { ...area, h: INK_H / PAGE.h };
}

/** A point on a page, as fractions of it, in the pad's own space, for the
    signature being signed at `spot` */
export function toPad(spot: Spot, u: number, v: number) {
  const box = inkArea(spot);
  return {
    x: ((u - box.x) / box.w) * PAD.w,
    y: ((v - box.y) / box.h) * PAD.h,
  };
}

/** One signature's ink, fitted into its box the way the guestbook page's
    picture of it is: as big as fits, in the middle */
export function signature(ctx: Ctx, entry: GuestbookEntry) {
  const [vx, vy, vw, vh] = entry.viewBox;
  const s = Math.min(SIG / vw, INK_H / vh);
  ctx.save();
  ctx.translate((SIG - vw * s) / 2 - vx * s, (INK_H - vh * s) / 2 - vy * s);
  ctx.scale(s, s);
  for (const p of entry.paths) {
    ctx.fillStyle = INK[p.color]?.export ?? P.ink;
    try {
      ctx.fill(new Path2D(p.d));
    } catch {
      // A path the canvas cannot read is left off the page
    }
  }
  ctx.restore();
}

/** What the pen has put down so far, in the ink's box */
export function penInk(ctx: Ctx, pen: Pen) {
  ctx.save();
  ctx.scale(PAD_PX, PAD_PX);
  for (const stroke of pen.strokes) {
    ctx.fillStyle = INK[stroke.color].export;
    ctx.fill(new Path2D(strokePath(stroke)));
  }
  if (pen.live) {
    ctx.fillStyle = INK[pen.live.color].export;
    ctx.fill(new Path2D(strokeOutlinePath(pen.live, pen.live.points, false)));
  }
  ctx.restore();
}

export const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};

/** Text cut short with an ellipsis to fit a width */
export function clipText(ctx: Ctx, text: string, width: number) {
  if (ctx.measureText(text).width <= width) {
    return text;
  }
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}...`).width > width) {
    cut = cut.slice(0, -1);
  }
  return `${cut.trimEnd()}...`;
}
