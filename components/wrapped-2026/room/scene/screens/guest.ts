import { INK } from "@/components/arc/signature-pad/ink";
import {
  strokeOutlinePath,
  strokePath,
} from "@/components/arc/signature-pad/stroke-outline";
import { MONTH_SHORT, nf } from "@/lib/format";
import type { GuestbookEntry } from "@/lib/guestbook";
import { LINES, type Pen } from "../../book-pages";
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

/* The guestbook's pages and the little screen with the room's global
   numbers. Both are painted from the guest feed (guest-feed.ts), so they
   change when the interface brings in something new.

   A page of the book is one canvas. Four of them are enough for the whole
   book: the page lying on the left, the one on the right, and the two faces
   of the leaf being turned, which are only made the first time a page is. */

/** One page, in canvas pixels */
export const PAGE = { w: 1024, h: 1280 };
/** The signing pad's own space: a line in the book is one pad */
const PAD = { w: 600, h: 260 };
/** Where the ink of each line goes: `outer` and `inner` are the margins at
    the page's edge and at the fold */
const LINE = { outer: 104, inner: 160, top: 124, w: 760, h: 330, step: 372 };
/** Canvas pixels to one pad unit */
const PAD_PX = LINE.w / PAD.w;
/** How far down a line's ink the rule it is signed on runs */
const RULE = 262;

const RULE_INK = "rgba(60,40,20,0.26)";
const FAINT_INK = "rgba(60,40,20,0.45)";

/** A left page has the fold on its right. Page 0, the title, is a left. */
const isLeft = (page: number) => page % 2 === 0;
const inkX = (page: number) => (isLeft(page) ? LINE.outer : LINE.inner);

/** Where the ink of a line sits on its page, as fractions of the page: the
    book uses it to bring the free line up to the visitor, and to tell where
    on the pad the pointer is */
export function lineBox(page: number, line: number) {
  return {
    x: inkX(page) / PAGE.w,
    y: (LINE.top + line * LINE.step) / PAGE.h,
    w: LINE.w / PAGE.w,
    h: LINE.h / PAGE.h,
    /** With the name under it */
    full: LINE.step / PAGE.h,
  };
}

/** A point on a page, as fractions of it, in the pad's own space */
export function toPad(page: number, line: number, u: number, v: number) {
  const box = lineBox(page, line);
  return {
    x: ((u - box.x) / box.w) * PAD.w,
    y: ((v - box.y) / box.h) * PAD.h,
  };
}

/** One signature at the size it was signed, in the middle of its line: a
    big one is brought down to fit, and a small one stays small */
function signature(ctx: Ctx, entry: GuestbookEntry, x: number, y: number) {
  const [vx, vy, vw, vh] = entry.viewBox;
  const s = Math.min(LINE.w / vw, LINE.h / vh, PAD_PX * 1.25);
  ctx.save();
  ctx.translate(
    x + (LINE.w - vw * s) / 2 - vx * s,
    y + (LINE.h - vh * s) / 2 - vy * s
  );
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

/** What the pen has put down so far, on the free line */
function penInk(ctx: Ctx, pen: Pen, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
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

const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};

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

export function createGuestScreens(type: Type) {
  const { display, body, hand } = type;

  /** The pen, while the visitor has it: the book's controller writes here */
  const pen: Pen = {
    on: false,
    color: "black",
    strokes: [],
    live: null,
    name: "",
  };

  /** True once this browser's own signature is somewhere in the book */
  const signedHere = () => guestFeed.mine.size > 0;

  /* The title page, on the left of the first spread */
  const title = (ctx: Ctx) => {
    const total = guestFeed.total ?? guestFeed.stats?.signatures ?? 0;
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
    ctx.fillText("Sign on the next free line.", mid, 1010);
    ctx.fillText("Turn back to see who came by.", mid, 1056);
  };

  /** The rule a line is signed on, and the cross that says where */
  const rule = (ctx: Ctx, x: number, y: number, cross: boolean) => {
    ctx.strokeStyle = RULE_INK;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.setLineDash([1, 13]);
    ctx.beginPath();
    ctx.moveTo(x + (cross ? 64 : 4), y + RULE);
    ctx.lineTo(x + LINE.w - 4, y + RULE);
    ctx.stroke();
    ctx.setLineDash([]);
    if (cross) {
      ctx.strokeStyle = P.pink;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + RULE - 40);
      ctx.lineTo(x + 44, y + RULE - 4);
      ctx.moveTo(x + 44, y + RULE - 40);
      ctx.lineTo(x + 8, y + RULE - 4);
      ctx.stroke();
    }
  };

  /** Under a line: which one it is, who signed, and when */
  const caption = (
    ctx: Ctx,
    x: number,
    y: number,
    place: number,
    name: string,
    opts: { dim?: boolean; when?: string; you?: boolean } = {}
  ) => {
    const at = y + LINE.h + 20;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = P.pink;
    ctx.font = display(24);
    const no = `No. ${nf.format(place + 1)}`;
    ctx.fillText(no, x + 4, at);
    let run = x + 4 + ctx.measureText(no).width + 18;
    if (name) {
      ctx.fillStyle = opts.dim ? FAINT_INK : P.ink;
      ctx.font = hand(42);
      ctx.fillText(name, run, at - 2);
      run += ctx.measureText(name).width + 16;
    }
    if (opts.you) {
      ctx.font = display(20);
      const w = ctx.measureText("YOU").width + 28;
      ctx.fillStyle = P.pink;
      round(ctx, run, at - 19, w, 38, 19);
      ctx.fill();
      ctx.fillStyle = P.ink;
      ctx.fillText("YOU", run + 14, at + 1);
    }
    if (opts.when) {
      ctx.textAlign = "right";
      ctx.fillStyle = P.ink3;
      ctx.font = body(24, 600);
      ctx.fillText(opts.when, x + LINE.w - 4, at);
    }
  };

  /** The line waiting for the next visitor */
  const freeLine = (ctx: Ctx, x: number, y: number, place: number) => {
    rule(ctx, x, y, true);
    const inked = pen.strokes.length > 0 || pen.live !== null;
    if (pen.on) {
      penInk(ctx, pen, x, y);
    }
    if (!inked) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = pen.on ? "rgba(60,40,20,0.3)" : P.pink;
      ctx.font = hand(pen.on ? 76 : 92);
      ctx.fillText(
        pen.on ? "sign here" : "Sign here",
        x + LINE.w / 2 + 20,
        y + RULE - 78
      );
    }
    const name = pen.name.trim().slice(0, 24);
    caption(ctx, x, y, place, pen.on ? name || "your name" : "", {
      dim: !name,
    });
  };

  const line = (ctx: Ctx, page: number, at: number) => {
    const place = (page - 1) * LINES + at;
    const x = inkX(page);
    const y = LINE.top + at * LINE.step;
    const total = guestFeed.total ?? 0;
    if (place > total || (place === total && signedHere())) {
      rule(ctx, x, y, false);
      return;
    }
    if (place === total) {
      freeLine(ctx, x, y, place);
      return;
    }
    rule(ctx, x, y, false);
    const entry = guestFeed.entries.get(place);
    if (!entry) {
      // Not fetched yet: the book has asked for it
      caption(ctx, x, y, place, "...", { dim: true });
      return;
    }
    signature(ctx, entry, x, y);
    caption(ctx, x, y, place, entry.name.slice(0, 24), {
      when: day(entry.createdAt),
      you: guestFeed.mine.has(entry.id),
    });
  };

  const paint = (ctx: Ctx, page: number) => {
    ctx.fillStyle = P.paper3;
    ctx.fillRect(0, 0, PAGE.w, PAGE.h);
    fold(ctx, page);
    if (page === 0) {
      title(ctx);
      return;
    }
    const x = inkX(page);
    ctx.textBaseline = "middle";
    ctx.textAlign = isLeft(page) ? "left" : "right";
    ctx.fillStyle = FAINT_INK;
    ctx.font = display(26);
    // Counted the way the strip under the book counts: the title is 1
    ctx.fillText(String(page + 1), isLeft(page) ? x + 4 : x + LINE.w - 4, 70);
    for (let at = 0; at < LINES; at++) {
      line(ctx, page, at);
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
