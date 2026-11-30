import { nf } from "@/lib/format";
import type { WrappedData } from "../../../types";
import {
  type Ctx,
  fillDisc,
  INKS,
  P,
  round,
  screen,
  type Type,
} from "./canvas";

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
  const code = screen(340, 600, (ctx, p) => {
    if (p < 0) {
      // It has crashed (the coffee, in secrets/coffee): a sad face on blue
      ctx.fillStyle = P.indigo;
      ctx.fillRect(0, 0, 340, 600);
      ctx.fillStyle = P.paper3;
      fillDisc(ctx, 96, 150, 13);
      fillDisc(ctx, 96, 232, 13);
      ctx.strokeStyle = P.paper3;
      ctx.lineWidth = 15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(268, 191, 82, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      [210, 150, 180, 110].forEach((wide, i) => {
        round(ctx, 60, 350 + i * 44, wide, 15, 7.5);
        ctx.fill();
      });
      return;
    }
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
    fillDisc(ctx, 236, 132, 44);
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

  /* The phone. At rest it is a lock screen: the island, the day, the time
     and one notification. While it is picked up (`p` part way) it is
     unlocked on a job well finished. */
  const PW = 260;
  const PH = 562;
  const now = new Date();
  const day = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const clock = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
  const tick = (ctx: Ctx, x: number, y: number, size: number) => {
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = size * 0.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x - size * 0.42, y + size * 0.04);
    ctx.lineTo(x - size * 0.12, y + size * 0.34);
    ctx.lineTo(x + size * 0.44, y - size * 0.34);
    ctx.stroke();
  };
  const phone = screen(PW, PH, (ctx, p) => {
    const unlocked = p > 0.14 && p < 0.86;
    if (unlocked) {
      ctx.fillStyle = P.green;
      ctx.fillRect(0, 0, PW, PH);
      tick(ctx, PW / 2, PH / 2, 150);
    } else {
      // The wallpaper: three flat inks, like the rest of the page
      ctx.fillStyle = "oklch(0.27 0.1 292)";
      ctx.fillRect(0, 0, PW, PH);
      ctx.fillStyle = P.indigo;
      fillDisc(ctx, 40, 470, 210);
      ctx.fillStyle = P.magenta;
      fillDisc(ctx, 250, 560, 170);
      ctx.fillStyle = P.cyan;
      fillDisc(ctx, 236, 330, 52);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = P.paper3;
      ctx.font = body(21, 700);
      ctx.fillText(day, PW / 2, 96);
      ctx.font = display(84);
      ctx.fillText(clock, PW / 2, 178);
      // One notification: done
      ctx.fillStyle = P.paper3;
      round(ctx, 14, 236, PW - 28, 70, 20);
      ctx.fill();
      ctx.fillStyle = P.green;
      round(ctx, 26, 249, 44, 44, 12);
      ctx.fill();
      tick(ctx, 48, 271, 30);
      ctx.fillStyle = P.ink;
      round(ctx, 84, 256, 112, 12, 6);
      ctx.fill();
      ctx.fillStyle = "oklch(0.62 0.02 62)";
      round(ctx, 84, 276, 148, 10, 5);
      ctx.fill();
      // The torch and the camera, bottom left and right
      ctx.fillStyle = "oklch(0.2 0.04 292 / 0.7)";
      fillDisc(ctx, 44, PH - 64, 23);
      fillDisc(ctx, PW - 44, PH - 64, 23);
    }
    // The Dynamic Island, and the bar along the bottom
    ctx.fillStyle = "#000";
    round(ctx, PW / 2 - 40, 16, 80, 25, 12.5);
    ctx.fill();
    ctx.fillStyle = unlocked ? P.ink : P.paper3;
    round(ctx, PW / 2 - 46, PH - 16, 92, 6, 3);
    ctx.fill();
  });

  return { tv, posts, code, hills, phone };
}
