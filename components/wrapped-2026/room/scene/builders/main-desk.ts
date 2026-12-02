import { BoxGeometry, MeshBasicMaterial, Vector3 } from "three";
import { easeInOutCubic, easeOutCubic } from "@/lib/math";
import { ball, box, cyl, INK, oklch, type V3 } from "../kit";
import { arc } from "../motion";
import { softBox } from "../soft";
import { C, DESK_FRONT, DESK_LEFT, type Kit, TURN } from "./base";
import { keyboard, ROWS_75, scarlett, standingDesk, xm5 } from "./gear";
import { g502 } from "./mouse";
import { armedMonitor } from "./props";
import { toy } from "./toys";
import { group, part, picture, plain, rod, spun } from "./util";
import { breathe, wash } from "./wash";

/* The main desk (window wall, left) */
export function buildMainDesk(k: Kit) {
  const { root, screens, add, foil } = k;

  // It runs left to a hand's width from the wall: the floor light stands in
  // that corner
  standingDesk(
    k,
    "desk",
    [2.22, 0.05, 0.8],
    [DESK_LEFT + 1.11, 0.72, DESK_FRONT - 0.4],
    [DESK_LEFT + 0.1, 2.28]
  );
  // The glow behind the monitors
  foil(root, softBox([1.36, 0.06, 0.05]), [1.42, 0.8, 0.11], 0.1, 0.5);
  // The Yunzii AL75: a silver aluminium case, Aifei Stealth caps in one dark
  // charcoal, and the thin light bar beside the arrows
  const yunzii = keyboard(k, root, [1.32, 0.77, 0.68], 0, {
    w: 0.315,
    d: 0.138,
    h: 0.026,
    body: oklch(0.84, 0.006, 250),
    cap: oklch(0.33, 0.008, 270),
    rows: ROWS_75,
  });
  // Its light bar breathes, and the glow under the board breathes with it
  const backlight = new MeshBasicMaterial({ color: INK.cyan.clone() });
  plain(
    yunzii,
    new BoxGeometry(0.03, 0.004, 0.004),
    backlight,
    [0.06, 0.032, 0.066]
  );
  const under = wash(
    root,
    0.46,
    0.26,
    [1.32, 0.7724, 0.68],
    [-TURN, 0, 0],
    "lamp"
  );
  under.color.copy(INK.cyan);
  k.idles.push((time) => {
    const b = breathe(time, 1.3, 0.4);
    backlight.color.copy(INK.cyan).multiplyScalar(0.55 + 0.45 * b);
    under.opacity = 0.12 + 0.16 * b;
  });
  toy(k, "keyboard", yunzii, {
    hit: [0.34, 0.07, 0.17],
    hitAt: [0, 0.02, 0],
    move: "press",
    much: 0.6,
    cue: "keys",
  });
  // The desk mat, the G502 and a cup
  box(root, C.coal, [0.3, 0.006, 0.27], [1.86, 0.77, 0.68]);
  toy(k, "mouse", g502(root, [1.86, 0.776, 0.68], -0.1), {
    hit: [0.1, 0.08, 0.15],
    hitAt: [0, 0.02, 0],
    move: "scoot",
    cue: "mouseClick",
  });
  const mug = group(root, [2.1, 0.77, 0.56]);
  cyl(mug, C.cream, [0.04, 0.032, 0.11], [0, 0, 0]);
  toy(k, "mug", mug, {
    hit: [0.11, 0.15, 0.11],
    hitAt: [0, 0.055, 0],
    move: "rock",
    cue: "clink",
  });
  // The Scarlett 2i2 for the SM7B, and the XM5s put down beside it
  toy(k, "scarlett", scarlett(root, [0.5, 0.77, 0.66], 0.35), {
    hit: [0.2, 0.08, 0.13],
    hitAt: [0, 0.025, 0],
    move: "hop",
    much: 0.5,
    cue: "knob",
  });
  toy(k, "headphones", xm5(root, [0.33, 0.77, 0.7], 0.5), {
    hit: [0.25, 0.09, 0.13],
    hitAt: [0, 0.03, 0],
    move: "hop",
    cue: "headphones",
  });

  // Three screens, as they stood before the PRISM+ went to the wall: two
  // side by side, angled in a little, and a third stood on its end at the
  // right of the desk and turned in. Each hangs on its own ULTI Core arm
  // and wears a Xiaomi light bar. The left one is the Dell S2725DSM, the
  // primary; the gear page does not name the other two.
  const monA = armedMonitor(
    k,
    [1.04, 0.77, 0.3],
    0.64,
    0.36,
    screens.left,
    0.14
  );
  const monB = armedMonitor(
    k,
    [1.72, 0.77, 0.3],
    0.64,
    0.36,
    screens.right,
    -0.14
  );
  k.refs.monitor = monA.head;
  const monitors = group(root, [1.38, 0.77, 0.3], true);
  add("monitors", monitors, {
    hit: [1.45, 0.6, 0.3],
    hitAt: [0, 0.4, 0.03],
    top: 0.76,
    zoom: 2.5,
    dur: 1.5,
    cue: "monitors",
    react: (p) => {
      screens.drawMonitors(easeOutCubic(p));
      const s = 1 + 0.07 * arc(part(p, 0, 0.35));
      monA.head.scale.setScalar(s);
      monB.head.scale.setScalar(s);
    },
  });
  // The screens lift with their own group
  monitors.attach(monA.g);
  monitors.attach(monB.g);
  // The third screen, stood on end with the code on it: a press wakes it
  const monC = armedMonitor(
    k,
    [2.29, 0.77, 0.36],
    0.36,
    0.62,
    screens.code.tex,
    -0.5,
    0.16
  );
  add("code", monC.g, {
    collect: false,
    hit: [0.42, 0.72, 0.2],
    hitAt: [0, 0.5, 0.03],
    top: 0.94,
    zoom: 2,
    dur: 0.6,
    cue: "screen",
    react: (p) => {
      monC.head.scale.setScalar(1 + 0.07 * arc(part(p, 0, 0.4)));
    },
  });

  // The 13-inch iPad Air, stood on end with the hills on, held up over the
  // right corner of the desk by a boom arm. The arm clamps over the right
  // edge of the desk, stands up a short post, and reaches the back of the
  // iPad in two jointed sections with an elbow between them. Nothing but
  // the clamp touches the desk.
  const pad = spun(root, [2.2, 0.885, 0.75], -0.5);
  const slate = group(pad, [0, 0, 0]);
  slate.rotation.x = -0.2;
  const PAD = { w: 0.215, h: 0.281, t: 0.008 };
  box(slate, oklch(0.5, 0.006, 260), [PAD.w, PAD.h, PAD.t], [0, 0, 0], {
    r: 0.003,
    corner: 0.02,
  });
  picture(
    slate,
    screens.hills.tex,
    PAD.w - 0.017,
    PAD.h - 0.017,
    [0, PAD.h / 2, PAD.t / 2 + 0.001],
    0,
    false,
    0.013
  );
  // The holder on its back: a spine with a claw over the top and bottom
  // edges, and the round head the arm turns on
  box(slate, C.black, [0.04, PAD.h + 0.014, 0.008], [0, -0.007, -0.008], {
    r: 0.003,
  });
  for (const y of [-0.009, PAD.h - 0.003]) {
    box(slate, C.black, [0.07, 0.012, 0.022], [0, y, -0.002], { r: 0.004 });
  }
  cyl(slate, C.coal, [0.024, 0.024, 0.018], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0, PAD.h / 2, -0.02);
  slate.updateWorldMatrix(true, false);
  const head = slate
    .localToWorld(new Vector3(0, PAD.h / 2, -0.04))
    .toArray() as V3;
  toy(k, "ipad", pad, {
    hit: [0.25, 0.32, 0.12],
    hitAt: [0, 0.14, -0.02],
    move: "rock",
    much: 0.45,
    cue: "ipad",
    zoom: 1.7,
  });
  const clampX = 2.405;
  const clampZ = 0.6;
  // The clamp: a plate on the desk, a jaw under it and the spine that joins
  // them past the edge
  box(root, C.black, [0.08, 0.022, 0.085], [clampX + 0.005, 0.77, clampZ], {
    r: 0.008,
  });
  box(root, C.black, [0.07, 0.05, 0.075], [clampX, 0.66, clampZ], { r: 0.01 });
  box(root, C.black, [0.022, 0.15, 0.075], [2.449, 0.648, clampZ], {
    r: 0.006,
  });
  cyl(root, C.black, [0.017, 0.019, 0.105], [clampX, 0.79, clampZ]);
  const shoulder: V3 = [clampX, 0.905, clampZ];
  const elbow: V3 = [clampX + 0.012, 1.15, clampZ - 0.07];
  rod(root, C.black, shoulder, elbow, 0.014);
  rod(root, C.black, elbow, head, 0.012);
  // Each joint is a fat knuckle with its pin through it
  for (const [at, r] of [
    [shoulder, 0.026],
    [elbow, 0.026],
    [head, 0.021],
  ] as [V3, number][]) {
    ball(root, C.coal, r, at);
    cyl(root, C.grey, [r * 0.42, r * 0.42, r * 2.3], [0, 0, 0], {
      rot: [0, 0, TURN],
    }).position.set(...at);
  }

  // The iPhone 14 Pro Max, a little bigger than life so it reads from across
  // the room, on a MagSafe stand: a round foot, a stem and the puck it clings
  // to. Black glass in a steel band with round corners, the Dynamic Island
  // and a lock screen on the front, and on the back the square camera bump
  // with its three lenses.
  const phone = group(root, [1.63, 0.77, 0.52], true);
  phone.rotation.y = -0.2;
  const steel = oklch(0.56, 0.008, 270);
  const silver = oklch(0.86, 0.006, 250);
  cyl(phone, silver, [0.042, 0.046, 0.009], [0, 0, 0], { r: 0.003 });
  rod(phone, silver, [0, 0.009, -0.014], [0, 0.124, -0.038], 0.006);
  cyl(phone, silver, [0.029, 0.029, 0.007], [0, 0, 0], {
    rot: [TURN - 0.22, 0, 0],
    r: 0.002,
  }).position.set(0, 0.126, -0.031);
  const LIFT = 0.03;
  const handset = group(phone, [0, LIFT, 0], true);
  const slab = group(handset, [0, 0, 0], true);
  slab.rotation.x = -0.22;
  const IP = { w: 0.094, h: 0.196, t: 0.0105 };
  box(slab, steel, [IP.w, IP.h, IP.t], [0, 0, 0], { r: 0.004, corner: 0.02 });
  for (const side of [1, -1]) {
    // Glass on both faces, a hair inside the band
    box(
      slab,
      C.black,
      [IP.w - 0.004, IP.h - 0.004, 0.001],
      [0, 0.002, (side * IP.t) / 2],
      { corner: 0.018 }
    );
  }
  picture(
    slab,
    screens.phone.tex,
    IP.w - 0.009,
    IP.h - 0.009,
    [0, IP.h / 2, IP.t / 2 + 0.0012],
    0,
    false,
    0.0155
  );
  // The side keys: power on the right, and the switch and two volume keys
  // on the left
  box(slab, steel, [0.002, 0.03, 0.004], [IP.w / 2, IP.h * 0.6, 0]);
  for (const [y, tall] of [
    [0.78, 0.01],
    [0.68, 0.018],
    [0.57, 0.018],
  ]) {
    box(slab, steel, [0.002, tall, 0.004], [-IP.w / 2, IP.h * y, 0]);
  }
  // The camera bump, top left as you look at the back
  const camX = IP.w / 2 - 0.029;
  const camY = IP.h - 0.058;
  box(slab, C.coal, [0.046, 0.046, 0.004], [camX, camY, -IP.t / 2 - 0.002], {
    r: 0.002,
    corner: 0.012,
  });
  for (const [dx, dy] of [
    [0.0105, 0.035],
    [0.0105, 0.012],
    [-0.0105, 0.0235],
  ]) {
    const at: V3 = [camX + dx, camY + dy, -IP.t / 2 - 0.0055];
    cyl(slab, steel, [0.0105, 0.0105, 0.003], [0, 0, 0], {
      rot: [TURN, 0, 0],
    }).position.set(...at);
    cyl(slab, C.black, [0.0078, 0.0078, 0.004], [0, 0, 0], {
      rot: [TURN, 0, 0],
    }).position.set(at[0], at[1], at[2] - 0.001);
  }
  ball(slab, INK.paper3, 0.0032, [
    camX - 0.0105,
    camY + 0.04,
    -IP.t / 2 - 0.004,
  ]);
  add("phone", phone, {
    hit: [0.26, 0.36, 0.26],
    hitAt: [0, 0.15, 0],
    top: 0.36,
    zoom: 1.7,
    cue: "phone",
    react: (p) => {
      // Picked up, turned once round, and unlocked on the way
      handset.position.y = LIFT + arc(p) * 0.22;
      handset.rotation.y = p < 1 ? easeInOutCubic(p) * Math.PI * 2 : 0;
      screens.phone.draw(p);
    },
  });
}
