import { type Ctx, fillDisc, P, round, screen, type Type } from "./canvas";

/* The Galaxy on the bed. At rest it shows the always on display: black, a
   small clock and the date. A press wakes it to the lock screen: a big
   stacked clock over a wallpaper of hills at sunset, the fingerprint ring
   near the bottom and the two shortcuts in the corners. The punch hole sits
   in the middle at the top either way. */

const GW = 260;
const GH = 558;

export function createGalaxy(type: Type) {
  const { display, body } = type;
  const now = new Date();
  const day = now.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  const hills = (ctx: Ctx) => {
    ctx.fillStyle = "oklch(0.36 0.08 30)";
    ctx.fillRect(0, 0, GW, GH);
    ctx.fillStyle = P.amber;
    fillDisc(ctx, GW * 0.7, GH * 0.6, 120);
    ctx.fillStyle = P.pink;
    fillDisc(ctx, GW * 0.7, GH * 0.6, 62);
    const band = (fill: string, y: number, amp: number, shift: number) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, GH);
      for (let x = 0; x <= GW; x += 20) {
        ctx.lineTo(x, y + Math.sin(x / 60 + shift) * amp);
      }
      ctx.lineTo(GW, GH);
      ctx.fill();
    };
    band("oklch(0.42 0.1 160)", GH * 0.66, 22, 1.2);
    band("oklch(0.32 0.08 175)", GH * 0.76, 16, 3.4);
    band("oklch(0.24 0.05 190)", GH * 0.86, 12, 5.1);
  };

  const lock = (ctx: Ctx) => {
    hills(ctx);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = P.paper3;
    // The clock, the hours over the minutes
    ctx.font = display(112);
    ctx.fillText(hours, GW / 2, 184);
    ctx.fillText(minutes, GW / 2, 290);
    ctx.font = body(20, 600);
    ctx.fillText(day, GW / 2, 330);
    // The fingerprint ring, under the glass
    ctx.strokeStyle = P.paper3;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(GW / 2, GH - 104, 24, 0, Math.PI * 2);
    ctx.stroke();
    // The phone and the camera shortcuts, bottom left and right
    ctx.fillStyle = "oklch(0.98 0 0 / 0.22)";
    fillDisc(ctx, 40, GH - 48, 20);
    fillDisc(ctx, GW - 40, GH - 48, 20);
  };

  const asleep = (ctx: Ctx) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, GW, GH);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "oklch(0.78 0.02 250)";
    ctx.font = display(46);
    ctx.fillText(`${hours}:${minutes}`, GW / 2, 214);
    ctx.font = body(15, 600);
    ctx.fillText(day, GW / 2, 242);
    // The battery, a small bar under the date
    ctx.fillStyle = P.lime;
    round(ctx, GW / 2 - 14, 258, 28, 6, 3);
    ctx.fill();
  };

  return screen(GW, GH, (ctx, p) => {
    const awake = p > 0.1 && p < 0.96;
    if (awake) {
      lock(ctx);
    } else {
      asleep(ctx);
    }
    // The punch hole camera, in the middle at the top
    ctx.fillStyle = "#000";
    fillDisc(ctx, GW / 2, 20, 8);
  });
}
