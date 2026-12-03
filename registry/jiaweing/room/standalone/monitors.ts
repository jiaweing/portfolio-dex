import { hash } from "../lib/math";
import {
  canvas,
  LEVELS,
  P,
  round,
  type Type,
  texture,
} from "../scene/screens/canvas";
import type { WrappedData } from "./wrapped-data";

/* Stands in for the site's desk monitors, which show the year's numbers.
   Here they share a greeting and a year of made-up activity, the same
   picture every time, drawn once on a wide canvas and cut down the middle,
   one half for each monitor. */

const MW = 1440;
const MH = 408;
const COLS = 53;

export function createMonitors(_data: WrappedData, type: Type) {
  const { display, body } = type;
  const [master, mctx] = canvas(MW, MH);
  const [leftEl, lctx] = canvas(MW / 2, MH);
  const [rightEl, rctx] = canvas(MW / 2, MH);
  const left = texture(leftEl);
  const right = texture(rightEl);

  const split = () => {
    lctx.drawImage(master, 0, 0);
    rctx.drawImage(master, -MW / 2, 0);
    left.needsUpdate = true;
    right.needsUpdate = true;
  };

  /** Drawn part way (0 to 1) as the monitors are switched on */
  const drawMonitors = (p: number) => {
    const ctx = mctx;
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, 0, MW, MH);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = P.lime;
    ctx.font = display(104);
    ctx.fillText("hello, world", 40, 128);
    ctx.fillStyle = P.paper;
    ctx.font = body(30);
    ctx.fillText("drag to look around", 44, 174);
    ctx.textAlign = "right";
    ctx.fillStyle = P.amber;
    ctx.font = display(104);
    ctx.fillText("3D", MW - 40, 128);
    ctx.fillStyle = P.paper;
    ctx.font = body(30);
    ctx.fillText("a room of my own", MW - 44, 174);

    const pitch = Math.floor((MW - 60) / COLS);
    const size = pitch - 5;
    const x0 = Math.round((MW - pitch * COLS + 5) / 2);
    const shown = Math.ceil(COLS * p);
    for (let c = 0; c < shown; c++) {
      for (let r = 0; r < 7; r++) {
        const level = Math.floor(hash(c * 7 + r) ** 1.6 * LEVELS.length);
        ctx.fillStyle = c * 7 + r === 200 ? P.pink : LEVELS[level];
        round(ctx, x0 + c * pitch, 206 + r * pitch, size, size, 4);
        ctx.fill();
      }
    }
    split();
  };
  drawMonitors(1);

  /** The site tears this picture during its live events; this room has
      none, so it only ever puts the picture back */
  const glitch = (_amount: number, _seed: number) => split();

  return { left, right, drawMonitors, glitch };
}
