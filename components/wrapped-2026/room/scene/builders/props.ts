import type { Color, Object3D, Texture } from "three";
import { ball, box, cyl, INK, oklch, type V3 } from "../kit";
import type { Cue } from "../sound/types";
import { C, type Kit, TURN } from "./base";
import { group, picture, spun, turned } from "./util";
import { breathe, wash } from "./wash";

/* Pieces that turn up more than once: a screen on an arm, a gaming chair,
   a letter in its envelope, and a fan with its motor. */

/** The clamp-on arm behind a screen: the clamp at the back of the desk, a
    short post, and an arm out to the plate on the screen's back. `g` stands
    where the screen would, `lift` is how far the screen's bottom edge is off
    the desk, and `h` is how tall the screen is. */
export function clampArm(g: Object3D, lift: number, h: number) {
  // Clamp and post, behind the screen
  box(g, C.black, [0.07, 0.03, 0.08], [0, 0, -0.13], { r: 0.008 });
  cyl(g, C.black, [0.018, 0.018, lift + h * 0.55], [0, 0.03, -0.13]);
  // The arm out to the screen's back plate
  box(g, C.coal, [0.03, 0.03, 0.11], [0, lift + h * 0.45, -0.075], { r: 0.01 });
  box(g, C.black, [0.09, 0.09, 0.012], [0, lift + h * 0.45 - 0.03, -0.03], {
    r: 0.006,
  });
}

/** A screen on a clamp-on arm, with a light bar along its top edge throwing
    a little light down. `at` is where the screen would stand. */
export function armedMonitor(
  k: Kit,
  at: V3,
  w: number,
  h: number,
  tex: Texture,
  rotY: number,
  lift = 0.14
) {
  const g = turned(k.root, at, rotY);
  clampArm(g, lift, h);
  const head = group(g, [0, lift, 0], true);
  box(head, C.black, [w + 0.03, h + 0.03, 0.026], [0, 0, 0], { corner: 0.02 });
  picture(head, tex, w, h, [0, (h + 0.03) / 2, 0.0145], 0, false, 0.012);
  // The light bar: a black rod clipped over the top edge, lit underneath
  const bar = Math.min(0.46, w * 0.72);
  cyl(head, C.black, [0.012, 0.012, bar], [0, 0, 0], {
    rot: [0, 0, Math.PI / 2],
    r: 0.004,
  }).position.set(0, h + 0.042, 0.012);
  box(
    head,
    oklch(0.97, 0.03, 85),
    [bar * 0.9, 0.003, 0.008],
    [0, h + 0.03, 0.02],
    {
      glow: true,
    }
  );
  // The warm light it throws on the desk below, like the Dell's on the
  // second desk. It lies on the desk, not on the arm, so it stays put when
  // the screen lifts, and it is kept soft so it does not add up with the
  // screen's own cool glow into one white patch.
  const pool = wash(
    spun(k.root, at, rotY),
    bar * 1.6,
    0.36,
    [0, 0.0028, 0.17],
    [-TURN, 0, 0],
    "lamp"
  );
  pool.color.copy(oklch(0.86, 0.11, 75));
  k.idles.push((time) => {
    pool.opacity = 0.17 + 0.03 * breathe(time, 0.5, at[0]);
  });
  return { g, head };
}

/** A Secretlab gaming chair, facing +z, like the two in the room. The seat
    spins on its base. A tall backrest with wide shoulder wings and side
    bolsters, a bucket seat with raised edges, a black head pillow on a strap,
    and the name on the backrest and the pillow. Every part is a fat cushion:
    nothing on it is thinner than a hand. */
export function chair(
  parent: Object3D,
  at: V3,
  rotY: number,
  shell: Color,
  pad: Color,
  logos: { back: Texture; pillow: Texture }
) {
  const g = group(parent, at, true);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = box(g, C.black, [0.32, 0.05, 0.07], [0, 0.03, 0], { r: 0.024 });
    leg.position.x = Math.cos(a) * 0.16;
    leg.position.z = Math.sin(a) * 0.16;
    leg.rotation.y = -a;
    ball(g, C.coal, 0.042, [Math.cos(a) * 0.3, 0.042, Math.sin(a) * 0.3]);
  }
  cyl(g, C.black, [0.04, 0.05, 0.3], [0, 0.07, 0]);
  const top = turned(g, [0, 0, 0], rotY);

  // The bucket seat: a base, a softer middle and two raised edges
  box(top, C.black, [0.5, 0.08, 0.46], [0, 0.33, -0.01], { r: 0.035 });
  box(top, shell, [0.56, 0.12, 0.52], [0, 0.38, 0], { r: 0.06, corner: 0.14 });
  box(top, pad, [0.36, 0.05, 0.42], [0, 0.49, 0.02], { r: 0.024, corner: 0.1 });
  for (const side of [-1, 1]) {
    box(top, shell, [0.1, 0.08, 0.46], [side * 0.235, 0.47, 0.02], {
      r: 0.04,
      corner: 0.06,
    });
  }

  // The backrest leans back on its own hinge. Its parts are placed in its
  // own space: up is up the backrest, +z is out of its face.
  const back = group(top, [0, 0.5, -0.27], true);
  back.rotation.x = -0.14;
  box(back, shell, [0.44, 0.86, 0.14], [0, 0, 0], { r: 0.06, corner: 0.16 });
  // Wide shoulders, the Secretlab wings
  box(back, shell, [0.6, 0.24, 0.15], [0, 0.5, -0.005], {
    r: 0.065,
    corner: 0.1,
  });
  // Side bolsters that hug the back
  for (const side of [-1, 1]) {
    box(back, shell, [0.1, 0.5, 0.17], [side * 0.215, 0.02, 0.02], {
      r: 0.045,
      corner: 0.05,
    });
  }
  // The soft middle, in the second colour
  box(back, pad, [0.28, 0.42, 0.03], [0, 0.05, 0.07], {
    r: 0.014,
    corner: 0.08,
  });
  // The lumbar pillow at the small of the back
  box(back, C.black, [0.3, 0.13, 0.08], [0, 0.1, 0.1], {
    r: 0.04,
    corner: 0.06,
  });
  // The black head pillow on its strap
  box(back, C.black, [0.34, 0.15, 0.1], [0, 0.56, 0.1], {
    r: 0.045,
    corner: 0.07,
  });
  picture(back, logos.pillow, 0.14, 0.056, [0, 0.637, 0.152], 0, true);
  // The name across the top of the backrest
  picture(back, logos.back, 0.15, 0.06, [0, 0.79, 0.072], 0, true);

  // The armrests
  for (const side of [-1, 1]) {
    box(top, C.black, [0.045, 0.19, 0.045], [side * 0.31, 0.44, 0.0]);
    box(top, C.black, [0.09, 0.05, 0.3], [side * 0.31, 0.62, 0.04], {
      r: 0.024,
      corner: 0.04,
    });
  }
  return { g, top };
}

/** One letter in its envelope, lying flat on `at` */
export function envelope(parent: Object3D, at: V3, rot: V3, own = false) {
  const g = group(parent, at, own);
  g.rotation.set(...rot);
  box(g, C.cream, [0.27, 0.014, 0.18], [0, 0, 0]);
  box(g, INK.pink, [0.045, 0.004, 0.045], [0.09, 0.014, -0.05]);
  return g;
}

/** A fan on a stem, blowing toward +x. Its blades turn on their own group. */
export function fan(parent: Object3D, at: V3, stem: number, r: number) {
  const g = group(parent, at, true);
  cyl(g, C.black, [r * 0.55, r * 0.65, 0.03], [0, 0, 0]);
  box(g, C.black, [0.035, stem, 0.035], [0, 0.03, 0]);
  const cage = cyl(g, C.coal, [r, r, 0.07], [0, 0, 0], {
    rot: [0, 0, TURN],
  });
  cage.position.set(0.02, stem + r, 0);
  const blades = group(g, [0.062, stem + r, 0], true);
  for (let i = 0; i < 3; i++) {
    const blade = box(blades, C.grey, [0.008, r * 0.82, r * 0.36], [0, 0, 0], {
      corner: r * 0.17,
    });
    const a = (i / 3) * Math.PI * 2;
    blade.position.set(0, Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44);
    blade.rotation.x = a;
  }
  cyl(blades, C.black, [0.03, 0.03, 0.016], [0, 0, 0], {
    rot: [0, 0, TURN],
  }).position.set(0.004, 0, 0);
  return { g, blades };
}

/** Turns a fan's blades. A press switches it off, and it slows to a stop; a
    press again switches it on, and it rushes up to speed and settles. */
function motor(k: Kit, blades: Object3D, speed: number, rush: number) {
  let on = true;
  let spin = speed;
  let kick = 0;
  k.idles.push((_time, dt) => {
    kick = Math.max(0, kick - dt * 0.8);
    const want = on ? speed + rush * kick : 0;
    spin += (want - spin) * Math.min(1, dt * (on ? 2 : 0.6));
    blades.rotation.x += dt * spin;
  });
  return {
    on: () => on,
    toggle: () => {
      on = !on;
      kick = on ? 1 : 0;
    },
  };
}

/** How a fan behaves when pressed */
interface FanSwitch {
  /** Turns a second at full speed, and the extra rush when switched on */
  speed: number;
  rush: number;
  /** Size and centre of the part you can press, its tag, and how close the
      camera comes */
  hit: V3;
  hitAt: V3;
  top: number;
  zoom: number;
  /** Seconds it shakes its head for, and how far */
  dur: number;
  shake: number;
  /** What switching it on and off sounds like */
  on: Cue;
  off: Cue;
}

/** Makes a fan from `fan` a toy: its motor runs, and a press shakes its head
    and switches it off, or on again */
export function switchedFan(
  k: Kit,
  id: string,
  f: ReturnType<typeof fan>,
  o: FanSwitch
) {
  const m = motor(k, f.blades, o.speed, o.rush);
  k.add(id, f.g, {
    collect: false,
    hit: o.hit,
    hitAt: o.hitAt,
    top: o.top,
    zoom: o.zoom,
    dur: o.dur,
    react: (p) => {
      f.g.rotation.y = Math.sin(p * Math.PI * 2) * o.shake;
    },
    tap: m.toggle,
    cue: () => (m.on() ? o.on : o.off),
  });
}
