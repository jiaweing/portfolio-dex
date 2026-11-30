import { nf } from "@/lib/format";
import type { WrappedData } from "../../../types";
import { INKS, P, round, screen, type Type } from "./canvas";

/* The other screens on the desks and the wall: the TV's channels, the blog's
   posts, the code, the hills and the phone. */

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

  /* The third screen on the main desk, stood on its end: work in progress,
     drawn as bars */
  const code = screen(340, 600, (ctx) => {
    ctx.fillStyle = P.ink2;
    ctx.fillRect(0, 0, 340, 600);
    ctx.fillStyle = P.ink3;
    ctx.fillRect(0, 0, 84, 600);
    const widths = [120, 190, 100, 210, 160, 70, 200, 130, 180, 90];
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle =
        i % 4 === 0 ? INKS[(i / 2) % INKS.length] : "oklch(0.5 0.03 62)";
      round(ctx, 104 + (i % 3) * 18, 36 + i * 30, widths[i % 10], 13, 6);
      ctx.fill();
    }
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = "oklch(0.45 0.03 62)";
      round(ctx, 14, 38 + i * 30, 36 + ((i * 37) % 24), 11, 5);
      ctx.fill();
    }
  });

  /* The tall screen on the second desk: a wallpaper of hills */
  const hills = screen(340, 600, (ctx) => {
    ctx.fillStyle = P.cyan;
    ctx.fillRect(0, 0, 340, 600);
    ctx.fillStyle = P.paper3;
    ctx.beginPath();
    ctx.arc(236, 132, 44, 0, Math.PI * 2);
    ctx.fill();
    const band = (fill: string, y: number, amp: number, shift: number) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, 600);
      for (let x = 0; x <= 340; x += 20) {
        ctx.lineTo(x, y + Math.sin(x / 70 + shift) * amp);
      }
      ctx.lineTo(340, 600);
      ctx.fill();
    };
    band(P.green, 320, 32, 0.4);
    band("oklch(0.74 0.17 150)", 410, 24, 2.2);
    band("oklch(0.56 0.13 152)", 500, 16, 4);
  });

  /* The phone: a job well finished */
  const phone = screen(170, 340, (ctx) => {
    ctx.fillStyle = P.green;
    ctx.fillRect(0, 0, 170, 340);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(46, 176);
    ctx.lineTo(76, 208);
    ctx.lineTo(128, 142);
    ctx.stroke();
  });

  return { tv, posts, code, hills, phone };
}
