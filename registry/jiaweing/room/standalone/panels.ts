import { hash } from "../lib/math";
import { INKS, P, round, screen, type Type } from "../scene/screens/canvas";
import { createDeskScreens } from "../scene/screens/desk";
import type { WrappedData } from "./wrapped-data";

/* Stands in for the site's TV and wide screen, which show its channels and
   its blog posts. Here the TV shows colour bars and the wide screen a radio
   that is on air. The code, the hills and the phone are the site's own
   (desk.ts). */

export function createPanels(_data: WrappedData, type: Type) {
  const { display, body } = type;

  /* The TV: colour bars, rising as it is switched on */
  const tv = screen(980, 550, (ctx, p) => {
    ctx.fillStyle = P.ink2;
    ctx.fillRect(0, 0, 980, 550);
    const w = 980 / INKS.length;
    INKS.forEach((ink, i) => {
      const h = 430 * p;
      ctx.fillStyle = ink;
      ctx.fillRect(i * w, 430 - h, w + 1, h);
    });
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, 430, 980, 120);
    ctx.fillStyle = P.paper;
    ctx.font = display(58);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NO SIGNAL", 490, 492);
  });

  /* The wide screen on the second desk: on air, with a level meter */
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
    ctx.fillText("lo-fi", 26, 218);
    ctx.fillStyle = P.paper;
    ctx.font = body(30);
    ctx.fillText("beats to", 30, 272);
    ctx.fillText("work to", 30, 310);
    const base = 338;
    for (let i = 0; i < 12; i++) {
      const h = Math.max(6, (0.25 + 0.75 * hash(i + 3)) * 270 * p);
      ctx.fillStyle = i === 7 ? P.pink : P.paper;
      round(ctx, 296 + i * 31.5, base - h, 23, h, 5);
      ctx.fill();
    }
  });

  const { code, hills, phone } = createDeskScreens(type);

  return { tv, posts, code, hills, phone };
}
