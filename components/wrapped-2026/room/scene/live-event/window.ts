import type { Color } from "three";
import type { SkyPhase } from "../../season";
import { WINDOW } from "../builders/base";
import { INK } from "../kit";
import type { SkyGuest } from "../screens/canvas";
import { SKY_H, SKY_W } from "../sky";
import { WHALE, WHALE_EYE } from "./models";

/* ---------- The whale as the window sees it ---------- */

const hex = (c: Color) => `#${c.clone().convertLinearToSRGB().getHexString()}`;
const SHADE: Record<SkyPhase, number> = {
  day: 0,
  dawn: 0.14,
  dusk: 0.3,
  night: 0.52,
};

/** Its side going past the glass: skin, pleats, a fin, and an eye that
    looks in. Drawn in metres, then set over the window's own picture. */
export function whaleAtWindow(at: {
  x: number;
  y: number;
  tilt: number;
  blink: number;
}) {
  const back = hex(WHALE.back);
  const back2 = hex(WHALE.back2);
  const belly = hex(WHALE.belly);
  const belly2 = hex(WHALE.belly2);
  const fin = hex(WHALE.fin);
  const ink = hex(INK.ink);
  const body = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(3.5, 0.05);
    ctx.bezierCurveTo(3.5, 1.2, 1.6, 1.38, 0, 1.22);
    ctx.bezierCurveTo(-1.6, 1.06, -2.7, 0.78, -3.4, 0.62);
    ctx.lineTo(-3.4, 0.36);
    ctx.bezierCurveTo(-2.4, -0.1, -1.4, -0.86, 0.2, -1.02);
    ctx.bezierCurveTo(2, -1.16, 3.5, -0.9, 3.5, 0.05);
    ctx.closePath();
  };
  const guest: SkyGuest = (ctx, phase) => {
    const unit = SKY_W / WINDOW.w;
    ctx.save();
    ctx.translate(
      (at.x - (WINDOW.x - WINDOW.w / 2)) * unit,
      (WINDOW.y + WINDOW.h / 2 - at.y) * (SKY_H / WINDOW.h)
    );
    ctx.scale(unit, -unit);
    ctx.rotate(at.tilt);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    body(ctx);
    ctx.fillStyle = back;
    ctx.fill();
    ctx.save();
    body(ctx);
    ctx.clip();
    // Folds of lighter paper along its back
    ctx.fillStyle = back2;
    for (let i = 0; i < 9; i++) {
      const x = -3 + i * 0.78;
      ctx.beginPath();
      ctx.moveTo(x, 1.5);
      ctx.lineTo(x + 0.5, 0.28 + (i % 2) * 0.2);
      ctx.lineTo(x + 0.95, 1.5);
      ctx.fill();
    }
    // The belly, pleated from the chin back
    ctx.beginPath();
    ctx.moveTo(3.6, -0.3);
    ctx.bezierCurveTo(2.2, -0.42, 0.4, -0.36, -1.9, -0.02);
    ctx.lineTo(-1.9, -1.4);
    ctx.lineTo(3.6, -1.4);
    ctx.closePath();
    ctx.fillStyle = belly;
    ctx.fill();
    ctx.strokeStyle = belly2;
    ctx.lineWidth = 0.05;
    for (let i = 0; i < 5; i++) {
      const y = -0.5 - i * 0.14;
      ctx.beginPath();
      ctx.moveTo(3.5, y - 0.02);
      ctx.bezierCurveTo(2.2, y - 0.12, 0.4, y - 0.06, -1.5 + i * 0.3, y + 0.3);
      ctx.stroke();
    }
    ctx.restore();

    // The fin, folded down and back
    ctx.beginPath();
    ctx.moveTo(1.7, -0.6);
    ctx.lineTo(0.3, -1.25);
    ctx.lineTo(0.9, -0.62);
    ctx.closePath();
    ctx.fillStyle = fin;
    ctx.fill();

    body(ctx);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.022;
    ctx.stroke();

    // The eye: it turns to the glass as it comes level
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.arc(WHALE_EYE.x, WHALE_EYE.y, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(WHALE_EYE.x, WHALE_EYE.y, 0.125, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.arc(WHALE_EYE.x + 0.045, WHALE_EYE.y + 0.05, 0.04, 0, Math.PI * 2);
    ctx.fill();
    if (at.blink > 0) {
      ctx.fillStyle = back;
      ctx.beginPath();
      ctx.arc(WHALE_EYE.x, WHALE_EYE.y, 0.21, 0, Math.PI, false);
      ctx.arc(
        WHALE_EYE.x,
        WHALE_EYE.y + 0.2 - at.blink * 0.4,
        0.21,
        Math.PI,
        0,
        true
      );
      ctx.fill();
    }

    // Out of the sun by evening, so it is shaded like the blocks behind it
    if (SHADE[phase] > 0) {
      body(ctx);
      ctx.fillStyle = `rgba(22, 18, 48, ${SHADE[phase]})`;
      ctx.fill();
    }
    ctx.restore();
  };
  return guest;
}
