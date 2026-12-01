import { nf } from "@/lib/format";
import type { GuestbookEntry } from "@/lib/guestbook";
import { guestFeed } from "../../guest-feed";
import { type Ctx, fillDisc, P, round, screen, type Type } from "./canvas";

/* The guestbook's open pages and the little screen with the room's global
   numbers. Both are painted from the guest feed (guest-feed.ts), so they
   change when the interface brings in something new. */

const INK: Record<GuestbookEntry["paths"][number]["color"], string> = {
  black: P.ink,
  blue: "#4f7cff",
  violet: "#8b5cf6",
};

/** One signature fitted inside a box, as it sits on the wall */
function signature(
  ctx: Ctx,
  entry: GuestbookEntry,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const [vx, vy, vw, vh] = entry.viewBox;
  const s = Math.min(w / vw, h / vh);
  ctx.save();
  ctx.translate(x + (w - vw * s) / 2 - vx * s, y + (h - vh * s) / 2 - vy * s);
  ctx.scale(s, s);
  for (const p of entry.paths) {
    ctx.fillStyle = INK[p.color] ?? P.ink;
    try {
      ctx.fill(new Path2D(p.d));
    } catch {
      // A path the canvas cannot read is left off the page
    }
  }
  ctx.restore();
}

export function createGuestScreens(type: Type) {
  const { display, body, hand } = type;

  /* The open book: the cover page on the left, the newest names on the
     right */
  const guestBook = screen(1024, 640, (ctx) => {
    ctx.fillStyle = P.paper3;
    ctx.fillRect(0, 0, 1024, 640);
    // The fold down the middle
    const fold = ctx.createLinearGradient(452, 0, 572, 0);
    fold.addColorStop(0, "rgba(0,0,0,0)");
    fold.addColorStop(0.5, "rgba(60,40,20,0.22)");
    fold.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fold;
    ctx.fillRect(452, 0, 120, 640);

    ctx.fillStyle = P.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = hand(96);
    ctx.fillText("Guestbook", 256, 190);
    const count = guestFeed.stats?.signatures ?? guestFeed.recent.length;
    ctx.font = body(34, 700);
    ctx.fillText(
      count === 1 ? "1 signature" : `${nf.format(count)} signatures`,
      256,
      300
    );
    ctx.fillStyle = P.pink;
    round(ctx, 116, 400, 280, 76, 38);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = display(34);
    ctx.fillText("SIGN ME", 256, 440);

    const recent = guestFeed.recent.slice(0, 4);
    if (recent.length === 0) {
      ctx.font = hand(52);
      ctx.fillStyle = P.ink3;
      ctx.fillText("Be the first", 768, 320);
      return;
    }
    for (const [i, entry] of recent.entries()) {
      const y = 40 + i * 145;
      signature(ctx, entry, 600, y, 340, entry.name ? 100 : 120);
      if (entry.name) {
        ctx.fillStyle = P.ink3;
        ctx.font = hand(30);
        ctx.fillText(entry.name.slice(0, 24), 770, y + 120);
      }
      ctx.strokeStyle = "rgba(60,40,20,0.18)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(600, y + 140);
      ctx.lineTo(940, y + 140);
      ctx.stroke();
    }
  });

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
