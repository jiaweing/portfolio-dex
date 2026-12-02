import {
  type Color,
  type Mesh,
  MeshBasicMaterial,
  type Object3D,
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

/** What the open door shows: two shelves running the full depth, and on
    them storage boxes with handle cut-outs, a row of books and a camera
    case, all solid things set back on the shelves */
function stockTheCupboard(store: Object3D) {
  const back = -ALEX.d / 2 + 0.018;
  const front = ALEX.d / 2 - 0.004;
  const shelves = [0.3, 0.52];
  for (const y of shelves) {
    box(
      store,
      C.white,
      [front - back - 0.006, 0.016, ALEX_OPEN.w - 0.002],
      [(front + back) / 2 - 0.003, y, 0],
      { r: 0.003 }
    );
  }
  const floors = [ALEX_OPEN.y, shelves[0] + 0.016, shelves[1] + 0.016];
  // colour, which shelf, along it, deep, tall, wide. Each is pushed back
  // to leave a lip of shelf in front of it.
  const boxes: [Color, number, number, number, number, number][] = [
    [INK.amber, 0, -0.105, 0.38, 0.17, 0.21],
    [C.teal, 0, 0.11, 0.34, 0.12, 0.2],
    [INK.pink, 1, -0.1, 0.34, 0.15, 0.22],
    [INK.cyan, 2, -0.115, 0.3, 0.09, 0.19],
  ];
  for (const [ink, shelf, z, deep, tall, wide] of boxes) {
    const x = front - 0.03 - deep / 2;
    box(store, ink, [deep, tall, wide], [x, floors[shelf], z], { r: 0.008 });
    // The handle hole in the front of the box
    box(
      store,
      C.black,
      [0.004, 0.022, wide * 0.36],
      [x + deep / 2, floors[shelf] + tall * 0.66, z],
      { r: 0.004 }
    );
  }
  // A lid on the amber box, a shade lighter than its body
  box(
    store,
    INK.paper,
    [0.39, 0.014, 0.215],
    [front - 0.03 - 0.19, floors[0] + 0.17, -0.105],
    { r: 0.006 }
  );
  // Books standing on the middle shelf, their spines to the door
  const books: [Color, number, number][] = [
    [C.red, 0.17, 0.026],
    [INK.indigo, 0.16, 0.032],
    [C.yellow, 0.18, 0.022],
    [C.coal, 0.15, 0.03],
  ];
  let z = 0.03;
  for (const [ink, tall, thick] of books) {
    box(
      store,
      ink,
      [0.2, tall, thick],
      [front - 0.05 - 0.1, floors[1], z + thick / 2],
      { r: 0.003 }
    );
    z += thick + 0.002;
  }
  // The last book leans on the others: its foot stands off by as much as
  // its top tips over, so its top corner rests on the row
  const tilt = 0.2;
  const lean = group(store, [front - 0.15, floors[1], z + 0.15 * tilt]);
  lean.rotation.x = -tilt;
  box(lean, INK.magenta, [0.19, 0.15, 0.022], [0, 0, 0.011], { r: 0.003 });
  // A black camera case with a strap loop, on the top shelf
  const caseX = front - 0.04 - 0.13;
  box(store, C.black, [0.26, 0.13, 0.17], [caseX, floors[2], 0.1], {
    r: 0.02,
  });
  box(
    store,
    C.coal,
    [0.03, 0.012, 0.08],
    [caseX + 0.13, floors[2] + 0.13, 0.1],
    { r: 0.005 }
  );
}

export function buildDrawersAndTheFan(k: Kit) {
  const { root, add } = k;

  // ALEX storage unit on castors, in the middle: one door, with the scoop on
  // its opening edge a little over half way up
  const store = alexUnit(root, STORE_Z, true);
  const door = { h: ALEX_OPEN.h - 0.004, w: ALEX_OPEN.w - 0.004 };
  stockTheCupboard(store);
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
