import { nf } from "@/lib/format";
import type { WrappedData } from "../../../types";
import { INKS, P, round, screen, type Type } from "./canvas";
import { createDeskScreens } from "./desk";

/* The other screens on the desks and the wall: the TV's channels, the blog's
   posts, and with them the code, the hills and the phone from desk.ts. */

export function createPanels(data: WrappedData, type: Type) {
  const { display, body } = type;

  /* The TV: the channels, biggest first */
  const rows = data.social
    .filter((s) => s.values.length > 0)
    .map((s) => ({ label: s.label, last: s.values.at(-1) ?? 0 }))
    .sort((a, b) => b.last - a.last)
    .slice(0, 5);
  const top = Math.max(1, ...rows.map((r) => r.last));
  const tv = screen(980, 550, (ctx, p) => {
    ctx.fillStyle = P.ink2;
    ctx.fillRect(0, 0, 980, 550);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = P.paper;
    ctx.font = display(58);
    ctx.fillText("CHANNELS", 40, 86);
    ctx.textAlign = "right";
    ctx.fillStyle = P.paper2;
    ctx.font = body(26, 600);
    ctx.fillText(`followers, since ${data.socialSince}`, 940, 82);
    rows.forEach((row, i) => {
      const y = 132 + i * 80;
      ctx.fillStyle = P.ink3;
      round(ctx, 40, y, 900, 62, 12);
      ctx.fill();
      ctx.fillStyle = INKS[i % INKS.length];
      const w = Math.max(70, 900 * (row.last / top) * p);
      round(ctx, 40, y, w, 62, 12);
      ctx.fill();
      ctx.textAlign = "left";
      ctx.fillStyle = P.ink;
      ctx.font = body(32, 800);
      if (w > 260) {
        ctx.fillText(row.label, 62, y + 43);
      }
      ctx.textAlign = "right";
      ctx.font = display(34);
      ctx.fillStyle = w > 760 ? P.ink : P.paper;
      ctx.fillText(nf.format(Math.round(row.last * p)), 920, y + 44);
      if (w <= 260) {
        ctx.textAlign = "left";
        ctx.fillStyle = P.paper;
        ctx.font = body(32, 800);
        ctx.fillText(row.label, 40 + w + 18, y + 43);
      }
    });
  });

  /* The wide screen on the second desk: posts on the blog, month by month */
  const peak = Math.max(1, ...data.perMonth);
  const peakAt = data.perMonth.indexOf(peak);
  const posts = screen(696, 408, (ctx, p) => {
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, 0, 696, 408);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = P.pink;
    round(ctx, 30, 30, 132, 44, 8);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = body(24, 800);
    ctx.fillText("ON AIR", 46, 61);
    ctx.fillStyle = P.amber;
    ctx.font = display(118);
    ctx.fillText(nf.format(Math.round(data.postTotal * p)), 26, 218);
    ctx.fillStyle = P.paper;
    ctx.font = body(30);
    ctx.fillText("posts on", 30, 272);
    ctx.fillText("the blog", 30, 310);
    const base = 338;
    const span = 270;
    data.perMonth.forEach((n, i) => {
      const h = Math.max(6, (n / peak) * span * p);
      ctx.fillStyle = i === peakAt ? P.pink : P.paper;
      round(ctx, 296 + i * 31.5, base - h, 23, h, 5);
      ctx.fill();
      ctx.fillStyle = P.paper2;
      ctx.font = body(18, 700);
      ctx.textAlign = "center";
      ctx.fillText("JFMAMJJASOND"[i], 307.5 + i * 31.5, base + 32);
    });
  });

  // The code, the hills and the phone show no numbers (desk.ts)
  const { code, hills, phone } = createDeskScreens(type);

  return { tv, posts, code, hills, phone };
}
