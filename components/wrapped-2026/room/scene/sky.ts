import type { SkyPhase } from "../season";

/* The sky behind everything outside the window, in the room's print style:
   three bands of colour, the sun or the moon, puffy clouds drifting past,
   and a hazy city along the horizon. At night the stars come out and a
   plane blinks across. The estate in front of it (the blocks, the trees,
   the snow) is real shapes standing behind the glass: see outside.ts.

   The glass shows a part of this picture 300 wide and 326 tall, and which
   part depends on where the camera is, so the sky turns with the room. The
   picture is bigger than the glass on every side to leave room for that. */

type Ctx = CanvasRenderingContext2D;

/** The whole picture */
export const SKY_W = 540;
export const SKY_H = 392;
/** The part the glass shows from the home view of the room */
export const SKY_FRAME = { x: 150, y: 22, w: 300, h: 326 };
const FX = SKY_FRAME.x;
const FY = SKY_FRAME.y;
const HORIZON = FY + 252;

interface Look {
  sky: [string, string, string];
  cloud: string;
  cloudShade: string;
  far: string;
  land: string;
}

const LOOKS: Record<SkyPhase, Look> = {
  dawn: {
    sky: ["oklch(0.56 0.12 292)", "oklch(0.76 0.13 345)", "oklch(0.91 0.1 65)"],
    cloud: "oklch(0.9 0.08 25)",
    cloudShade: "oklch(0.72 0.11 330)",
    far: "oklch(0.66 0.08 320)",
    land: "oklch(0.52 0.08 300)",
  },
  day: {
    sky: ["oklch(0.7 0.14 238)", "oklch(0.84 0.1 222)", "oklch(0.95 0.05 120)"],
    cloud: "oklch(0.99 0.008 90)",
    cloudShade: "oklch(0.87 0.045 240)",
    far: "oklch(0.8 0.05 232)",
    land: "oklch(0.7 0.09 170)",
  },
  dusk: {
    sky: ["oklch(0.4 0.14 292)", "oklch(0.63 0.2 348)", "oklch(0.83 0.15 58)"],
    cloud: "oklch(0.78 0.15 42)",
    cloudShade: "oklch(0.52 0.14 325)",
    far: "oklch(0.48 0.11 315)",
    land: "oklch(0.36 0.09 300)",
  },
  night: {
    sky: ["oklch(0.2 0.06 275)", "oklch(0.29 0.1 285)", "oklch(0.42 0.13 318)"],
    cloud: "oklch(0.38 0.07 290)",
    cloudShade: "oklch(0.28 0.06 285)",
    far: "oklch(0.32 0.07 290)",
    land: "oklch(0.22 0.05 280)",
  },
};

/** The same scatter every time */
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43_758.5453;
  return v - Math.floor(v);
};

function disc(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function skyBands(ctx: Ctx, look: Look) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, look.sky[0]);
  g.addColorStop(0.55, look.sky[1]);
  g.addColorStop(1, look.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SKY_W, SKY_H);
}

/** A soft round light with two rings of glow round it */
function glowDisc(ctx: Ctx, x: number, y: number, r: number, colour: string) {
  ctx.fillStyle = colour;
  ctx.globalAlpha = 0.14;
  disc(ctx, x, y, r * 2.3);
  ctx.globalAlpha = 0.24;
  disc(ctx, x, y, r * 1.55);
  ctx.globalAlpha = 1;
  disc(ctx, x, y, r);
}

function sunOrMoon(ctx: Ctx, phase: SkyPhase) {
  ctx.save();
  ctx.translate(FX, FY);
  if (phase === "day") {
    glowDisc(ctx, 228, 66, 24, "oklch(0.9 0.15 85)");
  } else if (phase === "dawn") {
    glowDisc(ctx, 74, 222, 32, "oklch(0.88 0.14 62)");
  } else if (phase === "dusk") {
    glowDisc(ctx, 226, 226, 34, "oklch(0.74 0.19 38)");
  } else {
    // A crescent: the glow, then the moon with a round bite cut out of it
    const moon = "oklch(0.95 0.04 95)";
    ctx.fillStyle = moon;
    ctx.globalAlpha = 0.12;
    disc(ctx, 222, 62, 44);
    ctx.globalAlpha = 0.2;
    disc(ctx, 222, 62, 30);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.rect(-FX, -FY, SKY_W, SKY_H);
    ctx.arc(231, 55, 17, 0, Math.PI * 2);
    ctx.clip("evenodd");
    disc(ctx, 222, 62, 19);
  }
  ctx.restore();
}

function stars(ctx: Ctx, time: number) {
  for (let i = 0; i < 84; i++) {
    const x = hash(i) * SKY_W;
    const y = hash(i + 100) * (HORIZON - 50);
    const big = hash(i + 200) > 0.82;
    const twinkle = 0.55 + 0.45 * Math.sin(time * (1 + hash(i + 300) * 2) + i);
    ctx.globalAlpha = big ? 0.6 + 0.4 * twinkle : 0.35 + 0.4 * twinkle;
    ctx.fillStyle = "oklch(0.97 0.03 90)";
    const s = big ? 2.4 : 1.4;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    if (big) {
      ctx.fillRect(x - 0.5, y - 4, 1, 8);
      ctx.fillRect(x - 4, y - 0.5, 8, 1);
    }
  }
  ctx.globalAlpha = 1;
  // A plane, crossing slowly, blinking
  const px = ((time * 6) % (SKY_W + 60)) - 30;
  const py = FY + 124 - px * 0.06;
  ctx.fillStyle = "oklch(0.95 0.02 90)";
  ctx.fillRect(px, py, 2, 2);
  if (Math.sin(time * 6) > 0.3) {
    ctx.fillStyle = "oklch(0.7 0.22 25)";
    disc(ctx, px + 4, py + 1, 1.6);
  }
}

/** One cumulus: round on top, flat underneath, shaded along its foot */
function cloud(ctx: Ctx, x: number, y: number, s: number, look: Look) {
  const puffs: [number, number, number][] = [
    [-26, 2, 13],
    [-10, -8, 17],
    [10, -12, 19],
    [28, -2, 14],
    [40, 4, 10],
  ];
  ctx.fillStyle = look.cloudShade;
  for (const [dx, dy, r] of puffs) {
    disc(ctx, x + dx * s, y + (dy + 4) * s, r * s);
  }
  ctx.fillRect(x - 36 * s, y + 2 * s, 80 * s, 12 * s);
  ctx.fillStyle = look.cloud;
  for (const [dx, dy, r] of puffs) {
    disc(ctx, x + dx * s, y + dy * s, r * s);
  }
  ctx.fillRect(x - 36 * s, y - 2 * s, 80 * s, 10 * s);
}

function clouds(ctx: Ctx, look: Look, time: number) {
  const span = SKY_W + 140;
  const set: [number, number, number, number][] = [
    [30, 52, 0.95, 2.2],
    [250, 112, 0.7, 3.1],
    [470, 150, 0.55, 1.6],
    [140, 176, 0.45, 2.6],
    [380, 36, 0.6, 1.9],
    [600, 84, 0.8, 2.4],
  ];
  for (const [x0, y, s, speed] of set) {
    const x = ((x0 + time * speed) % span) - 70;
    cloud(ctx, x, FY + y, s, look);
  }
}

/** Far towers in the haze, along the horizon */
function farCity(ctx: Ctx, look: Look) {
  ctx.fillStyle = look.far;
  let x = -4;
  let i = 0;
  while (x < SKY_W) {
    const w = 10 + hash(i + 40) * 16;
    const h = 18 + hash(i + 60) * 46;
    ctx.fillRect(x, HORIZON - h, w - 1.5, h + 20);
    if (hash(i + 70) > 0.5) {
      ctx.fillRect(x + 2, HORIZON - h - 5, w * 0.4, 5);
    }
    if (hash(i + 80) > 0.7) {
      ctx.fillRect(x + w / 2 - 0.6, HORIZON - h - 8, 1.2, 8);
    }
    x += w + hash(i + 90) * 4;
    i++;
  }
}

function birds(ctx: Ctx, time: number, colour: string) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const x = ((40 + i * 26 + time * 9) % (SKY_W + 40)) - 20;
    const y = FY + 96 + i * 9 + Math.sin(time * 0.8 + i) * 3;
    const flap = 2 + Math.sin(time * 5 + i * 2) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - flap);
    ctx.quadraticCurveTo(x - 2, y - 1, x, y);
    ctx.quadraticCurveTo(x + 2, y - 1, x + 5, y - flap);
    ctx.stroke();
  }
}

/** The land under the horizon, fading into the haze: it shows between the
    blocks, and under them when the camera comes down low */
function land(ctx: Ctx, look: Look) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, SKY_H);
  g.addColorStop(0, look.far);
  g.addColorStop(1, look.land);
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON + 6, SKY_W, SKY_H - HORIZON);
}

export function paintSky(ctx: Ctx, phase: SkyPhase, time: number) {
  const look = LOOKS[phase];
  skyBands(ctx, look);
  if (phase === "night") {
    stars(ctx, time);
  }
  sunOrMoon(ctx, phase);
  clouds(ctx, look, time);
  if (phase === "day" || phase === "dawn") {
    birds(
      ctx,
      time,
      phase === "day" ? "oklch(0.38 0.03 250)" : "oklch(0.36 0.06 310)"
    );
  }
  farCity(ctx, look);
  land(ctx, look);
}
