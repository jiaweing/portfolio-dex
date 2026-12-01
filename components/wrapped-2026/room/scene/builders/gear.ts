import {
  BoxGeometry,
  CatmullRomCurve3,
  type Color,
  type Object3D,
  TubeGeometry,
  Vector3,
} from "three";
import { ball, box, cyl, INK, oklch, shape, type V3 } from "../kit";
import { softBox } from "../soft";
import { C, type Kit, TURN } from "./base";
import { DESK_RISE, liftingDesk } from "./desk-lift";
import { top } from "./toys";
import { spun } from "./util";

/* The gear on the desks, from the gear page: the standing desks, the
   keyboards, the mice, the Scarlett and the XM5s. */

/* The two Xpanse standing desks, Maple Pro: a warm brown top on a black
   electric frame. Two T legs, a beam between them at the back, and the
   height keypad under the front edge on the right. A press runs the top up
   to standing height, and the next brings it down (desk-lift.ts). */
export function standingDesk(
  k: Kit,
  id: string,
  size: V3,
  at: V3,
  legs: [number, number]
) {
  const { root } = k;
  const { ride, press } = liftingDesk(k, id, size, at);
  box(top(k, id, root, size, at, undefined, press), C.wood, size, [0, 0, 0], {
    corner: 0.08,
    r: 0.012,
  });
  const under = at[1];
  const back = at[2] - size[2] / 2;
  const front = at[2] + size[2] / 2;
  // Each leg telescopes: the wide outer column stands on its foot, and the
  // slimmer inner one slides up out of it with the top, still well inside
  // it at full height
  const outer = 0.46;
  const inner = under + DESK_RISE - outer + 0.05;
  for (const x of legs) {
    const z = at[2] - 0.03;
    box(root, C.black, [0.1, outer, 0.08], [x, 0, z]);
    box(root, C.coal, [0.106, 0.014, 0.086], [x, outer - 0.014, z], {
      r: 0.004,
    });
    box(ride, C.black, [0.078, inner, 0.06], [x, under - inner, z]);
    box(root, C.black, [0.1, 0.03, size[2] - 0.1], [x, 0, at[2]]);
    box(ride, C.black, [0.1, 0.03, size[2] - 0.12], [x, under - 0.03, at[2]]);
  }
  box(
    ride,
    C.black,
    [legs[1] - legs[0], 0.045, 0.045],
    [(legs[0] + legs[1]) / 2, under - 0.1, back + 0.06]
  );
  box(
    ride,
    C.black,
    [0.1, 0.024, 0.045],
    [legs[1] - 0.18, under - 0.024, front - 0.05],
    {
      r: 0.008,
    }
  );
  ball(ride, INK.cyan, 0.004, [legs[1] - 0.16, under - 0.012, front - 0.026], {
    glow: true,
  });
}

/** Keyboard rows in key units; a negative number is a gap */
type KeyRows = number[][];
export const ROWS_75: KeyRows = [
  [1, -0.25, 1, 1, 1, 1, -0.25, 1, 1, 1, 1, -0.25, 1, 1, 1, 1, -1.25, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
];
export const ROWS_60: KeyRows = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];

/** A keyboard, front edge toward +z, standing on `at`: a case with its
    keys in real rows. `glow` lights the plate so it shows between keys. */
export function keyboard(
  k: Kit,
  parent: Object3D,
  at: V3,
  rotY: number,
  o: {
    w: number;
    d: number;
    h: number;
    body: Color;
    cap: Color;
    rows: KeyRows;
    glow?: boolean;
  }
) {
  const g = spun(parent, at, rotY);
  box(g, o.body, [o.w, o.h, o.d], [0, 0, 0], { r: 0.006, corner: 0.012 });
  const rim = 0.01;
  const units = o.rows[0].reduce((a, n) => a + Math.abs(n), 0);
  const u = (o.w - rim * 2) / units;
  const deep = (o.d - rim * 2) / o.rows.length;
  if (o.glow) {
    k.foil(
      g,
      softBox([o.w - rim * 1.6, 0.003, o.d - rim * 1.6], { r: 0.001 }),
      [0, o.h + 0.0015, 0],
      0,
      0.55
    );
  }
  o.rows.forEach((row, r) => {
    let x = -o.w / 2 + rim;
    const z = -o.d / 2 + rim + deep * (r + 0.5);
    for (const n of row) {
      const span = Math.abs(n) * u;
      if (n > 0) {
        shape(g, new BoxGeometry(span - 0.0022, 0.009, deep - 0.0022), o.cap, [
          x + span / 2,
          o.h + 0.0075,
          z,
        ]);
      }
      x += span;
    }
  });
  return g;
}

/** A mouse, nose toward -z, standing on `at`: a flat sole, a rounded palm
    that is highest toward the back, two keys that slope down to the nose
    with the split showing between them, and the wheel standing up in the
    split. `wide` and `tall` are the whole mouse. */
function mouse(
  parent: Object3D,
  at: V3,
  rotY: number,
  o: { wide: number; tall: number; body: Color; keys: Color; wheel: Color }
) {
  const g = spun(parent, at, rotY);
  const { wide, tall } = o;
  const palm = 0.036;
  box(g, o.body, [wide, 0.012, 0.126], [0, 0, 0.002], {
    r: 0.005,
    corner: wide * 0.42,
  });
  ball(g, o.body, palm, [0, 0.012, 0.026], {
    squash: [(wide / 2 - 0.001) / palm, (tall - 0.012) / palm, 1.14],
  });
  const low = tall * 0.2;
  for (const side of [-1, 1]) {
    box(
      g,
      o.keys,
      [wide / 2 - 0.0035, 0.02, 0.066],
      [side * (wide / 4 + 0.0002), low, -0.031],
      { r: 0.008, corner: 0.012, rot: [-0.17, 0, 0] }
    );
  }
  cyl(g, o.wheel, [0.0095, 0.0095, 0.007], [0, 0, 0], {
    rot: [0, 0, TURN],
  }).position.set(0, low + 0.019, -0.036);
  return g;
}

/** Logitech G502 LIGHTSPEED, nose toward -z: black and angular, a wide
    thumb shelf with its side button, a metal wheel and the lit G on the
    palm */
export function g502(parent: Object3D, at: V3, rotY: number) {
  const keys = oklch(0.43, 0.012, 280);
  const g = mouse(parent, at, rotY, {
    wide: 0.068,
    tall: 0.042,
    body: C.black,
    keys,
    wheel: C.grey,
  });
  box(g, C.black, [0.024, 0.012, 0.07], [-0.04, 0, 0.012], {
    r: 0.005,
    corner: 0.01,
    rot: [0, 0.14, 0],
  });
  box(g, keys, [0.004, 0.008, 0.032], [-0.034, 0.019, 0]);
  ball(g, INK.cyan, 0.007, [0, 0.0405, 0.034], {
    glow: true,
    squash: [1, 0.3, 1],
  });
  return g;
}

/** Logitech MX Master 3 in Graphite, nose toward -z: a tall sculpted body,
    a thumb rest on the left with its side wheel, and the steel wheel */
export function mxMaster(parent: Object3D, at: V3, rotY: number) {
  const steel = oklch(0.82, 0.006, 250);
  const g = mouse(parent, at, rotY, {
    wide: 0.074,
    tall: 0.05,
    body: oklch(0.4, 0.008, 260),
    keys: oklch(0.52, 0.008, 260),
    wheel: steel,
  });
  ball(g, oklch(0.33, 0.008, 260), 0.03, [-0.041, 0.011, 0.022], {
    squash: [0.85, 0.42, 1.55],
  });
  cyl(g, steel, [0.007, 0.007, 0.016], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(-0.038, 0.03, 0.004);
  return g;
}

/** Focusrite Scarlett 2i2, front toward +z: the red sleeve, the black front
    with two inputs, two gain knobs in green halos and the big monitor knob */
export function scarlett(parent: Object3D, at: V3, rotY: number) {
  const g = spun(parent, at, rotY);
  const red = oklch(0.52, 0.2, 25);
  box(g, red, [0.18, 0.0475, 0.11], [0, 0, 0], { r: 0.008, corner: 0.012 });
  box(g, C.black, [0.172, 0.04, 0.006], [0, 0.004, 0.055], { r: 0.003 });
  const face = 0.06;
  for (const x of [-0.072, -0.044]) {
    cyl(g, C.coal, [0.01, 0.01, 0.004], [x, 0.024, face], {
      rot: [TURN, 0, 0],
    });
  }
  for (const x of [-0.012, 0.016]) {
    cyl(g, INK.green, [0.011, 0.011, 0.003], [x, 0.024, face], {
      rot: [TURN, 0, 0],
      glow: true,
    });
    cyl(g, C.black, [0.008, 0.008, 0.008], [x, 0.024, face + 0.001], {
      rot: [TURN, 0, 0],
    });
  }
  cyl(g, C.black, [0.014, 0.014, 0.012], [0.052, 0.024, face + 0.002], {
    rot: [TURN, 0, 0],
  });
  cyl(g, C.coal, [0.006, 0.006, 0.006], [0.078, 0.024, face], {
    rot: [TURN, 0, 0],
  });
  return g;
}

/** Sony WH-1000XM5 in black, lying flat: two smooth oval cups and the thin
    band between them */
export function xm5(parent: Object3D, at: V3, rotY: number) {
  const g = spun(parent, at, rotY);
  for (const side of [-1, 1]) {
    ball(g, C.black, 0.045, [side * 0.075, 0.018, 0], {
      squash: [0.75, 0.42, 1.05],
    });
    ball(g, C.coal, 0.03, [side * 0.075, 0.034, 0], {
      squash: [0.75, 0.15, 1.05],
    });
  }
  const band = new CatmullRomCurve3(
    Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (i / 8);
      return new Vector3(
        -Math.cos(a) * 0.075,
        0.012,
        -0.04 - Math.sin(a) * 0.1
      );
    })
  );
  shape(g, new TubeGeometry(band, 24, 0.008, 6, false), C.black, [0, 0, 0]);
  return g;
}
