import {
  type Color,
  type Mesh,
  MeshBasicMaterial,
  OctahedronGeometry,
} from "three";
import { box, INK } from "../kit";
import { arc, easeBack } from "../motion";
import { C, type Kit, TURN } from "./base";
import {
  ALEX,
  ALEX_OPEN,
  ALEX_Z,
  alexDrawers,
  alexUnit,
  BOARD,
  MALM,
  MALM_Z,
  STORE_Z,
  scoop,
} from "./cabinets";
import { flowers } from "./flowers";
import { fan, switchedFan } from "./props";
import { swinger, toy } from "./toys";
import { group, part, plain, turned } from "./util";

export function buildDrawersAndTheFan(k: Kit) {
  const { root, add } = k;

  // ALEX storage unit on castors, in the middle: one door, with the scoop on
  // its opening edge a little over half way up
  const store = alexUnit(root, STORE_Z);
  const door = { h: ALEX_OPEN.h - 0.004, w: ALEX_OPEN.w - 0.004 };
  // What is on its shelves, seen when the door is open: two shelves and a
  // few boxes
  const inside = ALEX.d / 2 + 0.0025;
  for (const y of [0.3, 0.52]) {
    box(store, C.trim, [0.002, 0.012, ALEX_OPEN.w - 0.01], [inside, y, 0]);
  }
  const boxes: [Color, number, number, number, number][] = [
    // colour, how high it sits, along the shelf, tall, wide
    [INK.amber, 0.09, -0.11, 0.17, 0.14],
    [C.teal, 0.09, 0.08, 0.12, 0.2],
    [INK.pink, 0.312, -0.06, 0.15, 0.26],
    [C.black, 0.532, 0.1, 0.13, 0.16],
    [INK.cyan, 0.532, -0.12, 0.1, 0.14],
  ];
  for (const [ink, y, z, tall, wide] of boxes) {
    box(store, ink, [0.002, tall, wide], [inside + 0.0012, y, z], { r: 0.001 });
  }
  // The door hangs on its far edge and swings out into the room
  const leaf = group(
    store,
    [ALEX.d / 2 + 0.004, ALEX_OPEN.y + 0.002, door.w / 2],
    true
  );
  box(leaf, C.trim, [0.012, door.h, door.w], [0, 0, -door.w / 2], {
    r: 0.004,
  });
  scoop(leaf, [0.0075, door.h * 0.56 - 0.002, -door.w], 0.03, 0.085, TURN);
  add("cupboard", leaf, {
    collect: false,
    fixed: true,
    hit: [0.06, door.h, door.w],
    hitAt: [0.01, door.h / 2, -door.w / 2],
    top: door.h + 0.2,
    zoom: 2.4,
    dur: 0.7,
    ...swinger(
      (open) => {
        leaf.rotation.y = -1.25 * open;
      },
      "cupboardShut",
      "cupboardOpen"
    ),
  });

  // ALEX drawer unit on castors
  alexDrawers(k, "alex", root, ALEX_Z);

  // MALM chest of 3 drawers, nearer the desk, carrying the drawers find and
  // the flowers. The body stops short of the front so the top sits over the
  // drawer fronts, as it does on the real one.
  const top = 0.036;
  const face = MALM.d / 2 - 0.016;
  const drawers = group(root, [MALM.d / 2, 0, MALM_Z], true);
  box(
    drawers,
    C.white,
    [MALM.d - 0.016, MALM.h - 0.016, MALM.w],
    [-0.008, 0, 0],
    BOARD
  );
  box(drawers, C.white, [MALM.d, top, MALM.w], [0, MALM.h - top, 0], {
    r: 0.014,
    corner: 0.03,
  });
  // The shadow behind the fronts: it shows as the gap you pull each one by
  box(drawers, C.grey, [0.004, 0.7, MALM.w - 0.036], [face, 0.044, 0]);
  const fronts = [0, 1, 2].map((i) => {
    const g = group(drawers, [face, 0.046 + i * 0.233, 0], true);
    box(g, C.trim, [0.014, 0.227, MALM.w - 0.04], [0.007, 0, 0], {
      r: 0.005,
    });
    box(
      g,
      C.cream,
      [MALM.d - 0.08, 0.18, MALM.w - 0.08],
      [-(MALM.d - 0.08) / 2, 0.02, 0]
    );
    return g;
  });
  const stars: Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const star = plain(
      drawers,
      new OctahedronGeometry(0.05, 0),
      new MeshBasicMaterial({ color: i % 2 ? INK.amber : INK.lime }),
      [0.36, 0.6, 0]
    );
    star.visible = false;
    stars.push(star);
  }
  const bunch = flowers(drawers, [-0.04, MALM.h, -0.22]);
  add("drawers", drawers, {
    // The Nest Hub, the Switch and the gold figure stand on its top but are
    // not part of it: lifted under the pointer, the top would rise through
    // them
    fixed: true,
    hit: [0.58, 0.82, 0.84],
    hitAt: [0.03, 0.4, 0],
    top: 1,
    markAt: [0.1, 1.04, 0.14],
    zoom: 2.6,
    az: 38,
    dur: 1.6,
    // The drawers stay out while they are the thing in hand, and slide
    // back in after
    cue: "drawerOut",
    holds: "drawerIn",
    react: (p, t) => {
      fronts.forEach((f, i) => {
        const order = 2 - i;
        f.position.x =
          face + 0.2 * easeBack(part(p, order * 0.1, order * 0.1 + 0.35));
      });
      stars.forEach((star, i) => {
        const q = part(p, 0.18 + i * 0.05, 0.75 + i * 0.05);
        star.visible = q > 0 && q < 1;
        const a = (i / stars.length) * Math.PI * 2 + 0.6;
        star.position.set(
          0.36 + Math.cos(a) * 0.32 * q,
          0.66 + arc(q) * (0.5 + (i % 3) * 0.14),
          Math.sin(a) * 0.36 * q
        );
        star.rotation.y = t * 6 + i;
        star.scale.setScalar(0.6 + arc(q) * 0.7);
      });
    },
  });
  toy(k, "flowers", bunch, {
    hit: [0.26, 0.5, 0.26],
    hitAt: [0, 0.28, 0],
    move: "sway",
    cue: "petals",
    dur: 0.9,
    zoom: 1.8,
  });

  // The desk fan, at the back of the desk by the wall
  const desk = fan(
    turned(root, [0.36, 0.77, 0.24], -0.6),
    [0, 0, 0],
    0.16,
    0.17
  );
  switchedFan(k, "fan", desk, {
    speed: 2.2,
    rush: 24,
    hit: [0.3, 0.52, 0.4],
    hitAt: [0.02, 0.26, 0],
    top: 0.6,
    zoom: 2.2,
    dur: 0.6,
    shake: 0.5,
    on: "deskFanOn",
    off: "deskFanOff",
  });
}
