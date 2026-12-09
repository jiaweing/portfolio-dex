import { nf } from "@/lib/format";
import type { Placed, Spot } from "@/lib/guestbook-layout";
import type { PageSpot, Pen } from "../../book-pages";
import { guestFeed } from "../../guest-feed";
import {
  type Ctx,
  canvas,
  fillDisc,
  P,
  round,
  screen,
  type Type,
  texture,
} from "./canvas";
import {
  blockH,
  clipText,
  day,
  GAP,
  INK_H,
  NAME_H,
  NO_H,
  PAGE,
  penInk,
  SIG,
  sigArea,
  signature,
} from "./guest-sig";

/* The guestbook's pages and the little screen with the room's global
   numbers. Both are painted from the guest feed (guest-feed.ts), so they
   change when the interface brings in something new.

   A page of the book is one canvas. Four of them are enough for the whole
   book: the page lying on the left, the one on the right, and the two faces
   of the leaf being turned, which are only made the first time a page is.

   Nothing on a page is ruled. Each signature is drawn the way the guestbook
   page draws it: as wide as SIG_WIDTH of the page, its middle on the spot it
   was put, turned by its own tilt, with its name and number under it. */

const FAINT_INK = "rgba(60,40,20,0.45)";
const DOT_INK = "rgba(60,40,20,0.45)";

/** A left page has the fold on its right. Page 0, the title, is a left. */
const isLeft = (page: number) => page % 2 === 0;
/** The margin the page number keeps from the page's outer edge */
const EDGE = 104;

/** The shade a page falls into as it runs down into the fold */
function fold(ctx: Ctx, page: number) {
  const left = isLeft(page);
  const shade = ctx.createLinearGradient(
    left ? PAGE.w - 150 : 150,
    0,
    left ? PAGE.w : 0,
    0
  );
  shade.addColorStop(0, "rgba(60,40,20,0)");
  shade.addColorStop(0.7, "rgba(60,40,20,0.07)");
  shade.addColorStop(1, "rgba(60,40,20,0.24)");
  ctx.fillStyle = shade;
  ctx.fillRect(left ? PAGE.w - 150 : 0, 0, 150, PAGE.h);
}

export interface Sheet {
  tex: ReturnType<typeof texture>;
  /** The page it shows now */
  page: number;
  /** Shows a page: drawn again even if it is the same one */
  show: (page: number) => void;
}

/** A signature being carried to another spot, and where it is now */
export interface Carry extends PageSpot {
  id: string;
}

export function createGuestScreens(type: Type) {
  const { display, body, hand } = type;

  /** The pen, while the visitor has it: the book's controller writes here */
  const pen: Pen = {
    mode: "off",
    spot: null,
    hover: null,
    color: "black",
    strokes: [],
    live: null,
    name: "",
  };
  /** Your own signature, while it is picked up: the pointer moves it */
  const held: { carry: Carry | null } = { carry: null };

  /* The title page, on the left of the first spread */
  const title = (ctx: Ctx) => {
    const total = guestFeed.entries?.length ?? guestFeed.stats?.signatures ?? 0;
    const mid = PAGE.w / 2 - 20;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.save();
    ctx.translate(mid, 430);
    ctx.rotate(-0.05);
    ctx.fillStyle = P.ink;
    ctx.font = hand(190);
    ctx.fillText("Guestbook", 0, 0);
    // Underlined by hand, in the pink of the ribbon
    ctx.strokeStyle = P.pink;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-330, 104);
    ctx.bezierCurveTo(-140, 70, 120, 132, 340, 88);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = P.ink3;
    ctx.font = body(40, 700);
    ctx.fillText("Jia Wei's room, 2026", mid, 640);

    ctx.fillStyle = P.pink;
    round(ctx, mid - 220, 760, 440, 104, 52);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = display(40);
    ctx.fillText(
      total === 1 ? "1 SIGNATURE" : `${nf.format(total)} SIGNATURES`,
      mid,
      814
    );

    ctx.fillStyle = P.ink3;
    ctx.font = body(30, 600);
    ctx.fillText("Sign on any page, anywhere you like.", mid, 1010);
    ctx.fillText("Turn the pages to see who came by.", mid, 1056);
  };

  /** The pink YOU beside your own name */
  const youPill = (ctx: Ctx, x: number, at: number, w: number) => {
    ctx.fillStyle = P.pink;
    round(ctx, x, at - 18, w, 36, 18);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = display(20);
    ctx.fillText("YOU", x + 14, at + 1);
  };

  /** The name under the ink, centred, with YOU beside it when it is yours */
  const nameLine = (
    ctx: Ctx,
    name: string,
    opts: { dim?: boolean; you?: boolean }
  ) => {
    const at = INK_H + NAME_H / 2;
    ctx.font = display(20);
    const pill = opts.you ? ctx.measureText("YOU").width + 28 : 0;
    const space = name && opts.you ? 14 : 0;
    ctx.font = hand(44);
    // An empty name measures nothing and comes back empty
    const shown = clipText(ctx, name, SIG - pill - space);
    const run = ctx.measureText(shown).width;
    let x = SIG / 2 - (run + space + pill) / 2;
    if (shown) {
      ctx.fillStyle = opts.dim ? FAINT_INK : P.ink;
      ctx.fillText(shown, x, at - 2);
      x += run + space;
    }
    if (opts.you) {
      youPill(ctx, x, at, pill);
    }
  };

  /** Under a signature's ink, centred: the name, and under that its number
      and the day it was signed */
  const caption = (
    ctx: Ctx,
    place: number,
    name: string,
    opts: { dim?: boolean; when?: string; you?: boolean } = {}
  ) => {
    const named = Boolean(name) || Boolean(opts.you);
    const mid = SIG / 2;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    if (named) {
      nameLine(ctx, name, opts);
    }
    const at = INK_H + (named ? NAME_H + GAP : 0) + NO_H / 2;
    const no = `No. ${nf.format(place + 1)}`;
    ctx.font = display(22);
    const noW = ctx.measureText(no).width;
    ctx.font = body(22, 600);
    const when = opts.when ? `, ${opts.when}` : "";
    const whenW = when ? ctx.measureText(when).width : 0;
    const x = mid - (noW + whenW) / 2;
    ctx.fillStyle = P.pink;
    ctx.font = display(22);
    ctx.fillText(no, x, at);
    if (when) {
      ctx.fillStyle = P.ink3;
      ctx.font = body(22, 600);
      ctx.fillText(when, x + noW, at);
    }
  };

  /** A signature at its spot, as the guestbook page has it */
  const placedSig = (ctx: Ctx, p: Placed) => {
    const { entry } = p;
    const carried = held.carry?.id === entry.id ? held.carry : null;
    const at = carried ?? p;
    const you = guestFeed.mine.has(entry.id);
    const name = entry.name.slice(0, 40);
    const h = blockH(Boolean(name) || you);
    ctx.save();
    ctx.translate(at.x * PAGE.w, at.y * PAGE.h);
    ctx.rotate((entry.rotation * Math.PI) / 180);
    if (carried) {
      ctx.scale(1.06, 1.06);
    }
    ctx.translate(-SIG / 2, -h / 2);
    signature(ctx, entry);
    caption(ctx, p.place, name, { when: day(entry.createdAt), you });
    ctx.restore();
  };

  /** Where the pen will come down: a cross and a short dotted rule along
      the bottom of the ink, the mark a form leaves where it wants a
      signature, with "Sign here" over it until there is ink */
  const mark = (ctx: Ctx, words: boolean) => {
    const base = INK_H - 22;
    ctx.strokeStyle = P.pink;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(6, base - 16);
    ctx.lineTo(38, base + 16);
    ctx.moveTo(38, base - 16);
    ctx.lineTo(6, base + 16);
    ctx.stroke();
    ctx.strokeStyle = DOT_INK;
    ctx.lineWidth = 6;
    ctx.setLineDash([1, 17]);
    ctx.beginPath();
    ctx.moveTo(58, base);
    ctx.lineTo(SIG - 4, base);
    ctx.stroke();
    ctx.setLineDash([]);
    if (words) {
      ctx.save();
      ctx.translate(SIG / 2, base - 76);
      ctx.rotate(-0.05);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = P.pink;
      ctx.font = hand(66);
      ctx.fillText("Sign here", 0, 0);
      ctx.restore();
    }
  };

  /** The spot being signed: the mark, the ink so far, and the name typed */
  const signingAt = (ctx: Ctx, spot: Spot) => {
    const area = sigArea(spot, true);
    const inked = pen.strokes.length > 0 || pen.live !== null;
    const name = pen.name.trim().slice(0, 40);
    ctx.save();
    ctx.translate(area.x * PAGE.w, area.y * PAGE.h);
    mark(ctx, !inked);
    penInk(ctx, pen);
    caption(ctx, guestFeed.entries?.length ?? 0, name || "your name", {
      dim: !name,
      you: true,
    });
    ctx.restore();
  };

  /** Where the spot would go, under a mouse that is choosing one */
  const hovering = (ctx: Ctx, spot: Spot) => {
    const area = sigArea(spot, true);
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.translate(area.x * PAGE.w, area.y * PAGE.h);
    mark(ctx, true);
    ctx.restore();
  };

  /** While a spot is being chosen: big on a clean page, and tucked up by
      the page number on one that already has signatures to keep clear of */
  const tapAnywhere = (ctx: Ctx, clean: boolean) => {
    ctx.save();
    ctx.translate(PAGE.w / 2, clean ? PAGE.h * 0.47 : 70);
    ctx.rotate(-0.035);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = P.pink;
    ctx.font = hand(clean ? 96 : 52);
    ctx.fillText("Tap anywhere", 0, 0);
    ctx.restore();
  };

  const paint = (ctx: Ctx, page: number) => {
    ctx.fillStyle = P.paper3;
    ctx.fillRect(0, 0, PAGE.w, PAGE.h);
    fold(ctx, page);
    if (page === 0) {
      title(ctx);
      return;
    }
    ctx.textBaseline = "middle";
    ctx.textAlign = isLeft(page) ? "left" : "right";
    ctx.fillStyle = FAINT_INK;
    ctx.font = display(26);
    // Counted the way the strip under the book counts: the title is 1
    ctx.fillText(
      String(page + 1),
      isLeft(page) ? EDGE + 4 : PAGE.w - EDGE - 4,
      70
    );
    const here = guestFeed.placed.filter((p) => p.page === page);
    // The one being carried goes on top of the rest
    const carried = held.carry?.id;
    const order = [
      ...here.filter((p) => p.entry.id !== carried),
      ...here.filter((p) => p.entry.id === carried),
    ];
    for (const p of order) {
      placedSig(ctx, p);
    }
    penOn(ctx, page, here.length === 0);
  };

  /** The pen over a page: the spot being signed, or the one a mouse would
      pick, or a word to tap anywhere */
  const penOn = (ctx: Ctx, page: number, clean: boolean) => {
    if (pen.mode === "sign" && pen.spot?.page === page) {
      signingAt(ctx, pen.spot);
    } else if (pen.mode === "place" && pen.hover?.page === page) {
      hovering(ctx, pen.hover);
    } else if (pen.mode === "place") {
      tapAnywhere(ctx, clean);
    }
  };

  const sheet = (page: number): Sheet => {
    const [el, ctx] = canvas(PAGE.w, PAGE.h);
    const made: Sheet = {
      tex: texture(el),
      page,
      show: (next) => {
        made.page = next;
        paint(ctx, next);
        made.tex.needsUpdate = true;
      },
    };
    made.show(page);
    return made;
  };

  /* The book as it lies on the lectern, and the leaf that turns */
  const sheets: { left: Sheet; right: Sheet; front?: Sheet; back?: Sheet } = {
    left: sheet(0),
    right: sheet(1),
  };
  const guestBook = {
    pen,
    held,
    left: sheets.left,
    right: sheets.right,
    /** The two faces of the leaf being turned: made when first wanted */
    leaf: () => {
      sheets.front ??= sheet(1);
      sheets.back ??= sheet(2);
      return { front: sheets.front, back: sheets.back };
    },
    dispose: () => {
      for (const made of Object.values(sheets)) {
        made?.tex.dispose();
      }
    },
  };

  /* The live screen: everyone's numbers, not just this visitor's */
  const guestStats = screen(640, 400, (ctx) => {
    ctx.fillStyle = "oklch(0.24 0.02 270)";
    ctx.fillRect(0, 0, 640, 400);
    ctx.fillStyle = P.pink;
    fillDisc(ctx, 44, 44, 11);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = display(30);
    ctx.fillText("LIVE", 66, 46);
    ctx.fillStyle = P.paper;
    ctx.font = body(22, 700);
    ctx.fillText("everyone, everywhere", 160, 47);

    const s = guestFeed.stats;
    if (!s) {
      ctx.textAlign = "center";
      ctx.font = body(28, 700);
      ctx.fillText("tuning in...", 320, 220);
      return;
    }
    const secrets = Object.values(s.secrets).reduce((a, b) => a + b, 0);
    const cells: [number, string, string][] = [
      [s.visitors, "visitors", P.cyan],
      [s.finds, "finds", P.lime],
      [s.cleared, "cleared it", P.amber],
      [secrets, "secrets", P.magenta],
      [s.figures, "figures", P.green],
      [s.signatures, "signed", P.pink],
    ];
    ctx.textAlign = "center";
    for (const [i, [value, label, ink]] of cells.entries()) {
      const cx = 115 + (i % 3) * 205;
      const cy = 150 + Math.floor(i / 3) * 140;
      ctx.fillStyle = ink;
      ctx.font = display(value > 99_999 ? 40 : 54);
      ctx.fillText(nf.format(value), cx, cy);
      ctx.fillStyle = P.paper;
      ctx.font = body(22, 600);
      ctx.fillText(label, cx, cy + 46);
    }
  });

  return { guestBook, guestStats };
}

export type GuestBook = ReturnType<typeof createGuestScreens>["guestBook"];
