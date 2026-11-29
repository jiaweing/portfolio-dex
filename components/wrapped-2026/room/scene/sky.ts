import type { SkyPhase } from "../season";

/* What is outside the window: a Singapore view in the room's print style.
   Sky in three bands, the sun or the moon, puffy clouds drifting past, a
   hazy city on the horizon, three HDB blocks with their corridors and
   coloured panels, and the top of a rain tree in front. Windows light up
   as the day goes; at night the stars come out and a plane blinks across.
   In December snow settles on the roofs and the trees, and falls.

   Drawn in a space 300 wide and 326 tall, the shape of the glass. */

type Ctx = CanvasRenderingContext2D;

export const SKY_W = 300;
export const SKY_H = 326;
const HORIZON = 252;

interface Look {
  sky: [string, string, string];
  cloud: string;
  cloudShade: string;
  far: string;
  block: string;
  blockShade: string;
  glass: string;
  lit: string;
  /** How many windows are lit, 0 to 1 */
  lights: number;
  leaf: string;
  leafLight: string;
  trunk: string;
}

const LOOKS: Record<SkyPhase, Look> = {
  dawn: {
    sky: ["oklch(0.56 0.12 292)", "oklch(0.76 0.13 345)", "oklch(0.91 0.1 65)"],
    cloud: "oklch(0.9 0.08 25)",
    cloudShade: "oklch(0.72 0.11 330)",
    far: "oklch(0.66 0.08 320)",
    block: "oklch(0.76 0.06 330)",
    blockShade: "oklch(0.64 0.07 315)",
    glass: "oklch(0.5 0.07 300)",
    lit: "oklch(0.9 0.12 80)",
    lights: 0.12,
    leaf: "oklch(0.42 0.08 165)",
    leafLight: "oklch(0.56 0.1 140)",
    trunk: "oklch(0.34 0.04 40)",
  },
  day: {
    sky: ["oklch(0.7 0.14 238)", "oklch(0.84 0.1 222)", "oklch(0.95 0.05 120)"],
    cloud: "oklch(0.99 0.008 90)",
    cloudShade: "oklch(0.87 0.045 240)",
    far: "oklch(0.8 0.05 232)",
    block: "oklch(0.96 0.02 88)",
    blockShade: "oklch(0.86 0.03 250)",
    glass: "oklch(0.58 0.06 240)",
    lit: "oklch(0.58 0.06 240)",
    lights: 0,
    leaf: "oklch(0.55 0.13 148)",
    leafLight: "oklch(0.7 0.15 135)",
    trunk: "oklch(0.42 0.05 50)",
  },
  dusk: {
    sky: ["oklch(0.4 0.14 292)", "oklch(0.63 0.2 348)", "oklch(0.83 0.15 58)"],
    cloud: "oklch(0.78 0.15 42)",
    cloudShade: "oklch(0.52 0.14 325)",
    far: "oklch(0.48 0.11 315)",
    block: "oklch(0.5 0.08 310)",
    blockShade: "oklch(0.4 0.08 300)",
    glass: "oklch(0.33 0.06 295)",
    lit: "oklch(0.9 0.13 82)",
    lights: 0.35,
    leaf: "oklch(0.32 0.07 185)",
    leafLight: "oklch(0.42 0.08 160)",
    trunk: "oklch(0.26 0.04 320)",
  },
  night: {
    sky: ["oklch(0.2 0.06 275)", "oklch(0.29 0.1 285)", "oklch(0.42 0.13 318)"],
    cloud: "oklch(0.38 0.07 290)",
    cloudShade: "oklch(0.28 0.06 285)",
    far: "oklch(0.32 0.07 290)",
    block: "oklch(0.3 0.04 280)",
    blockShade: "oklch(0.24 0.04 280)",
    glass: "oklch(0.22 0.03 280)",
    lit: "oklch(0.9 0.13 85)",
    lights: 0.5,
    leaf: "oklch(0.22 0.04 220)",
    leafLight: "oklch(0.3 0.05 200)",
    trunk: "oklch(0.18 0.02 280)",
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
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, SKY_W, SKY_H);
    ctx.arc(231, 55, 17, 0, Math.PI * 2);
    ctx.clip("evenodd");
    disc(ctx, 222, 62, 19);
    ctx.restore();
  }
}

function stars(ctx: Ctx, time: number) {
  for (let i = 0; i < 46; i++) {
    const x = hash(i) * SKY_W;
    const y = hash(i + 100) * 190;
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
  const py = 108 - px * 0.08;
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
    [190, 112, 0.7, 3.1],
    [320, 150, 0.55, 1.6],
    [110, 176, 0.45, 2.6],
  ];
  for (const [x0, y, s, speed] of set) {
    const x = ((x0 + time * speed) % span) - 70;
    cloud(ctx, x, y, s, look);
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
    if (hash(i + 80) > 0.7) {
      ctx.fillRect(x + w / 2 - 0.6, HORIZON - h - 8, 1.2, 8);
    }
    x += w + hash(i + 90) * 4;
    i++;
  }
}

/** An HDB block: corridors, a strip of colour up one side, the windows,
    and the water tank on the roof */
function block(
  ctx: Ctx,
  look: Look,
  x: number,
  top: number,
  w: number,
  accent: string,
  seed: number,
  time: number
) {
  const bottom = SKY_H;
  ctx.fillStyle = look.block;
  ctx.fillRect(x, top, w, bottom - top);
  // The shaded side
  ctx.fillStyle = look.blockShade;
  ctx.fillRect(x + w - 7, top, 7, bottom - top);
  // The colour strip and the tank
  ctx.fillStyle = accent;
  ctx.fillRect(x + 4, top, 6, bottom - top);
  ctx.fillStyle = look.blockShade;
  ctx.fillRect(x + w * 0.3, top - 9, w * 0.28, 9);
  ctx.fillRect(x - 1, top - 2, w + 2, 3);
  // Floors: a corridor line and a row of windows on each
  const floor = 11;
  let f = 0;
  for (let y = top + 7; y < bottom; y += floor) {
    ctx.fillStyle = look.blockShade;
    ctx.fillRect(x + 12, y + 7.5, w - 20, 1.2);
    let c = 0;
    for (let wx = x + 14; wx < x + w - 12; wx += 8) {
      const n = seed * 1000 + f * 40 + c;
      // A few windows go on and off as the evening goes
      const flick = hash(n + Math.floor(time / 6 + hash(n) * 5)) > 0.85;
      const on = hash(n) < look.lights !== flick && look.lights > 0;
      ctx.fillStyle = on ? look.lit : look.glass;
      ctx.fillRect(wx, y, 4.5, 5.5);
      c++;
    }
    f++;
  }
}

/** The top of a rain tree: a wide, soft crown of leaf clusters */
function tree(ctx: Ctx, look: Look, cx: number, cy: number, s: number) {
  ctx.fillStyle = look.trunk;
  ctx.fillRect(cx - 4 * s, cy, 8 * s, SKY_H - cy);
  const clumps: [number, number, number][] = [
    [-46, 8, 22],
    [-24, -6, 26],
    [2, -12, 28],
    [28, -4, 25],
    [50, 8, 20],
    [-8, 12, 24],
    [22, 14, 22],
  ];
  ctx.fillStyle = look.leaf;
  for (const [dx, dy, r] of clumps) {
    disc(ctx, cx + dx * s, cy + dy * s, r * s);
  }
  ctx.fillStyle = look.leafLight;
  for (const [dx, dy, r] of clumps.slice(0, 5)) {
    disc(ctx, cx + (dx - 4) * s, cy + (dy - 8) * s, r * 0.45 * s);
  }
}

function birds(ctx: Ctx, time: number, colour: string) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const x = ((40 + i * 26 + time * 9) % (SKY_W + 40)) - 20;
    const y = 96 + i * 9 + Math.sin(time * 0.8 + i) * 3;
    const flap = 2 + Math.sin(time * 5 + i * 2) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - flap);
    ctx.quadraticCurveTo(x - 2, y - 1, x, y);
    ctx.quadraticCurveTo(x + 2, y - 1, x + 5, y - flap);
    ctx.stroke();
  }
}

/* Snow for December: where each flake starts, how fast it falls, how big */
const FLAKES = Array.from({ length: 70 }, (_, i) => ({
  x: hash(i + 500) * SKY_W,
  y: hash(i + 600),
  fall: 0.045 + hash(i + 700) * 0.06,
  size: 2 + hash(i + 800) * 3,
  sway: hash(i + 900) * 6.3,
}));

function snowfall(ctx: Ctx, night: boolean, time: number) {
  ctx.fillStyle = night ? "oklch(0.96 0.02 280)" : "oklch(1 0 0)";
  for (const f of FLAKES) {
    const y = ((f.y + time * f.fall) % 1) * (SKY_H + 10) - 6;
    const x = f.x + Math.sin(time * 0.8 + f.sway) * 9;
    disc(ctx, x, y, f.size / 2);
  }
}

/** Snow settled on the roofs and on the tree */
function snowCaps(ctx: Ctx, night: boolean, roofs: [number, number, number][]) {
  ctx.fillStyle = night ? "oklch(0.86 0.03 280)" : "oklch(0.99 0.005 240)";
  for (const [x, top, w] of roofs) {
    ctx.beginPath();
    ctx.roundRect(x - 2, top - 5, w + 4, 6, 3);
    ctx.fill();
  }
  for (const [dx, dy, r] of [
    [-24, -18, 14],
    [2, -26, 16],
    [28, -16, 13],
  ]) {
    disc(ctx, 58 + dx, 276 + dy, r);
    disc(ctx, 248 + dx * 0.8, 286 + dy * 0.8, r * 0.8);
  }
}

export function paintSky(
  ctx: Ctx,
  phase: SkyPhase,
  snowy: boolean,
  time: number
) {
  const look = LOOKS[phase];
  const night = phase === "night";
  skyBands(ctx, look);
  if (night) {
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
  const roofs: [number, number, number][] = [
    [6, 150, 92],
    [112, 196, 66],
    [192, 126, 102],
  ];
  const accents = [
    "oklch(0.74 0.12 200)",
    "oklch(0.8 0.13 70)",
    "oklch(0.72 0.15 350)",
  ];
  roofs.forEach(([x, top, w], i) => {
    block(ctx, look, x, top, w, accents[i], i + 1, time);
  });
  tree(ctx, look, 58, 276, 1);
  tree(ctx, look, 248, 286, 0.8);
  if (snowy) {
    snowCaps(ctx, night, roofs);
    snowfall(ctx, night, time);
  }
}
