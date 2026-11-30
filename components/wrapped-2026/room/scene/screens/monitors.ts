import { CODE_STATS } from "@/lib/wrapped-2026-data";
import { summarise } from "../../../days";
import type { WrappedData } from "../../../types";
import {
  canvas,
  INKS,
  LEVELS,
  nf,
  P,
  round,
  type Type,
  texture,
} from "./canvas";

/* The two desk monitors: the year's contributions and its calendar, drawn
   once on a wide picture and cut down the middle, one half each. */

export function createMonitors(data: WrappedData, type: Type) {
  const { display, body } = type;

  const { best, total } = summarise(data.days);
  const contributions = total || CODE_STATS.contributionsFallback;
  const times = (contributions / CODE_STATS.contributions2025).toFixed(1);

  // The year's calendar, padded so 1 January sits on its weekday row
  const first =
    data.days.length > 0
      ? new Date(`${data.days[0].date}T00:00:00Z`).getUTCDay()
      : 0;
  const cells: (WrappedData["days"][number] | null)[] = [
    ...new Array(first).fill(null),
    ...data.days,
  ];
  const cols = Math.max(1, Math.ceil(cells.length / 7));

  /* The two desk monitors share one picture, cut down the middle */
  const MW = 1440;
  const MH = 408;
  const [master, mctx] = canvas(MW, MH);
  const [leftEl, lctx] = canvas(MW / 2, MH);
  const [rightEl, rctx] = canvas(MW / 2, MH);
  const left = texture(leftEl);
  const right = texture(rightEl);
  const drawMonitors = (p: number) => {
    const ctx = mctx;
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, 0, MW, MH);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = P.lime;
    ctx.font = display(104);
    ctx.fillText(nf.format(Math.round(contributions * p)), 40, 128);
    ctx.fillStyle = P.paper;
    ctx.font = body(30);
    ctx.fillText("contributions in 2026", 44, 174);

    ctx.textAlign = "right";
    ctx.fillStyle = P.amber;
    ctx.font = display(104);
    ctx.fillText(`${times}x`, MW - 40, 128);
    ctx.fillStyle = P.paper;
    ctx.font = body(30);
    ctx.fillText("last year", MW - 44, 174);

    const pitch = Math.floor((MW - 60) / cols);
    const size = pitch - 5;
    const x0 = Math.round((MW - pitch * cols + 5) / 2);
    const y0 = 206;
    const shown = Math.ceil(cols * p);
    for (let c = 0; c < shown; c++) {
      for (let r = 0; r < 7; r++) {
        const day = cells[c * 7 + r];
        if (!day) {
          continue;
        }
        ctx.fillStyle =
          best && day.date === best.date && day.count > 0
            ? P.pink
            : LEVELS[Math.min(4, Math.max(0, day.level))];
        round(ctx, x0 + c * pitch, y0 + r * pitch, size, size, 4);
        ctx.fill();
      }
    }
    lctx.drawImage(master, 0, 0);
    rctx.drawImage(master, -MW / 2, 0);
    left.needsUpdate = true;
    right.needsUpdate = true;
  };
  drawMonitors(1);

  /** The live events: tears the monitors' picture into sliding bands. With
      0 the picture is put back as it was. `seed` picks which bands. */
  const glitch = (amount: number, seed: number) => {
    lctx.drawImage(master, 0, 0);
    rctx.drawImage(master, -MW / 2, 0);
    if (amount > 0) {
      const dice = (n: number) => {
        const v = Math.sin((seed + n) * 127.1 + 311.7) * 43_758.5453;
        return v - Math.floor(v);
      };
      [lctx, rctx].forEach((ctx, side) => {
        const bands = 3 + Math.round(amount * 5);
        for (let i = 0; i < bands; i++) {
          const k = side * 40 + i * 3;
          const y = Math.floor(dice(k) * MH);
          const h = 8 + Math.floor(dice(k + 1) * 46);
          const dx = Math.round((dice(k + 2) - 0.5) * amount * 220);
          ctx.drawImage(ctx.canvas, 0, y, MW / 2, h, dx, y, MW / 2, h);
          if (i % 2 === 0) {
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = INKS[(i + side + Math.floor(seed)) % INKS.length];
            ctx.fillRect(0, y + h - 5, MW / 2, 5);
            ctx.globalAlpha = 1;
          }
        }
      });
    }
    left.needsUpdate = true;
    right.needsUpdate = true;
  };

  return { left, right, drawMonitors, glitch };
}
