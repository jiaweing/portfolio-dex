import { CircleGeometry, type Object3D } from "three";
import { box, cyl, oklch, shape, type V3 } from "../kit";
import { arc } from "../motion";
import { C, DESK_FRONT, type Kit, TURN } from "./base";
import { group, part } from "./util";

/* The IKEA pieces along the left wall, at the sizes on their product pages,
   all white and flush to the wall, facing into the room. From the desk
   toward the door:
   MALM chest of 3 drawers, 80 wide, 48 deep, 78 high. Three equal fronts
   set between the sides under a top that sits over them, no handles, and a
   low plinth.
   ALEX drawer unit on castors, 58 deep and 76 high as on its page, but
   drawn 48 wide instead of 36 so it holds its own next to the MALM. Five
   fronts set inside the frame, two shallow over three deep, each with a
   scoop cut out of its top edge.
   ALEX storage unit on castors, the same size. One door inside the frame
   with a scoop cut out of its opening edge.
   The MALM starts right where the main desk ends, and the two ALEX units
   follow it toward the door.
   The desk fan stands at the back of the desk, by the wall. */
export const MALM = { w: 0.8, d: 0.48, h: 0.78 };
/** A 70 cm body on 6 cm castors */
export const ALEX = { w: 0.48, d: 0.58, h: 0.76, castor: 0.06 };
/** Flat-pack board: rounded like the rest of the room, but tighter */
export const BOARD = { r: 0.02, corner: 0.035 };
/** Where the three start: the front edge of the main desk */
const RUN_START = DESK_FRONT;
// From the desk toward the door: MALM, then the ALEX storage unit, then the
// ALEX drawer unit.
export const MALM_Z = RUN_START + MALM.w / 2;
export const STORE_Z = MALM_Z + MALM.w / 2 + 0.02 + ALEX.w / 2;
export const ALEX_Z = STORE_Z + ALEX.w + 0.015;
/** The middle of the top of the two ALEX units, where the tree stands */
export const ALEX_TOP: V3 = [ALEX.d / 2, ALEX.h, (STORE_Z + ALEX_Z) / 2];

/** The dark of a pull cut out of a front: half a disc on the face of a unit
    that looks along +x. `wide` runs along the wall and `tall` up it. */
export function scoop(
  parent: Object3D,
  at: V3,
  wide: number,
  tall: number,
  from: number
) {
  const cut = shape(
    parent,
    new CircleGeometry(1, 16, from, Math.PI),
    C.coal,
    at
  );
  cut.rotation.y = TURN;
  cut.scale.set(wide, tall, 1);
  return cut;
}

/** An ALEX body: the white frame on four black twin-wheel castors, and the
    shadow inside it that shows as the thin gap round each front. A hollow
    one is built from real boards round an open front, for a door that
    opens onto something. */
export function alexUnit(parent: Object3D, z: number, hollow = false) {
  const unit = group(parent, [ALEX.d / 2, 0, z]);
  for (const x of [-0.235, 0.235]) {
    for (const cz of [-0.125, 0.125]) {
      box(unit, C.black, [0.042, 0.012, 0.042], [x, ALEX.castor - 0.012, cz], {
        r: 0.004,
      });
      cyl(unit, C.black, [0.011, 0.011, 0.026], [x, ALEX.castor - 0.036, cz]);
      cyl(unit, C.black, [0.026, 0.026, 0.036], [x - 0.008, 0.008, cz], {
        rot: [TURN, 0, 0],
        r: 0.008,
      });
    }
  }
  if (hollow) {
    alexCarcass(unit);
    return unit;
  }
  box(
    unit,
    C.white,
    [ALEX.d, ALEX.h - ALEX.castor, ALEX.w],
    [0, ALEX.castor, 0],
    BOARD
  );
  box(
    unit,
    C.grey,
    [0.004, ALEX_OPEN.h, ALEX_OPEN.w],
    [ALEX.d / 2, ALEX_OPEN.y, 0]
  );
  return unit;
}

/** The inside of a hollow ALEX is a touch darker than its outside, as it
    would be with the light only coming in at the front */
const INSIDE = oklch(0.9, 0.012, 88);

/** Boards round the opening of a hollow ALEX: bottom, top, two sides and
    a back, each as thick as the frame round the opening, with a darker
    lining so the inside reads as a space */
function alexCarcass(unit: Object3D) {
  const { d, w, h, castor } = ALEX;
  const side = (w - ALEX_OPEN.w) / 2;
  const back = 0.016;
  const board = { r: 0.006 };
  const top = ALEX_OPEN.y + ALEX_OPEN.h;
  box(unit, C.white, [d, ALEX_OPEN.y - castor, w], [0, castor, 0], board);
  box(unit, C.white, [d, h - top, w], [0, top, 0], board);
  for (const s of [-1, 1]) {
    box(
      unit,
      C.white,
      [d, ALEX_OPEN.h, side],
      [0, ALEX_OPEN.y, s * (w / 2 - side / 2)],
      board
    );
  }
  box(
    unit,
    C.white,
    [back, ALEX_OPEN.h, ALEX_OPEN.w],
    [-d / 2 + back / 2, ALEX_OPEN.y, 0]
  );
  // The lining: back, sides and ceiling of the space, just inside the boards
  const depth = d - back - 0.004;
  const mid = back / 2 + 0.002;
  box(
    unit,
    INSIDE,
    [0.002, ALEX_OPEN.h, ALEX_OPEN.w],
    [-d / 2 + back + 0.001, ALEX_OPEN.y, 0]
  );
  for (const s of [-1, 1]) {
    box(
      unit,
      INSIDE,
      [depth, ALEX_OPEN.h, 0.002],
      [mid, ALEX_OPEN.y, s * (ALEX_OPEN.w / 2 - 0.001)]
    );
  }
  box(unit, INSIDE, [depth, 0.002, ALEX_OPEN.w], [mid, top - 0.002, 0]);
}
/** The opening in the front of an ALEX frame */
export const ALEX_OPEN = {
  y: ALEX.castor + 0.019,
  h: 0.664,
  w: ALEX.w - 0.032,
};
/** Where the face of an ALEX front is */
export const ALEX_FACE = ALEX.d / 2 + 0.0115;

/** An ALEX drawer unit on castors: three deep drawers under two shallow
    ones. It stands with its back on x = 0 of `parent`, facing +x. A press
    pulls its drawers out one after another, from the bottom up, and they
    run back in. */
export function alexDrawers(k: Kit, id: string, parent: Object3D, z: number) {
  const alex = alexUnit(parent, z);
  alex.userData.own = true;
  const gap = 0.004;
  const shut = ALEX.d / 2 + 0.004;
  let y = ALEX_OPEN.y + 0.002;
  const fronts = [0.15, 0.15, 0.15, 0.097, 0.097].map((h) => {
    const front = group(alex, [shut, y, 0], true);
    box(front, C.trim, [0.012, h, ALEX_OPEN.w - 0.004], [0, 0, 0], {
      r: 0.004,
    });
    // The drawer behind its front, out of sight until it is pulled
    box(
      front,
      C.white,
      [0.2, h * 0.72, ALEX_OPEN.w - 0.03],
      [-0.106, 0.006, 0]
    );
    scoop(front, [ALEX_FACE - shut, h - 0.003, 0], 0.085, 0.026, Math.PI);
    y += h + gap;
    return front;
  });
  k.add(id, alex, {
    collect: false,
    fixed: true,
    hit: [ALEX.d + 0.04, ALEX.h, ALEX.w + 0.02],
    hitAt: [0.01, ALEX.h / 2, 0],
    top: ALEX.h + 0.14,
    zoom: 2.4,
    dur: 1.1,
    cue: "alexDrawers",
    react: (p) => {
      fronts.forEach((front, i) => {
        const wait = i * 0.08;
        front.position.x = shut + 0.17 * arc(part(p, wait, wait + 0.62));
      });
    },
  });
  return alex;
}
