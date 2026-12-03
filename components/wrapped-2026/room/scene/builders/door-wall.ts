import { DoubleSide, MeshBasicMaterial, PlaneGeometry } from "three";
import { easeOutCubic } from "@/lib/math";
import { ball, box, type V3 } from "../kit";
import { outdoors } from "../lights-out";
import { arc } from "../motion";
import { C, D, DOOR_X, DOORWAY, type Kit, T, TURN, TV_X } from "./base";
import { top, toy } from "./toys";
import { group, part, picture, plain, turnedPart } from "./util";

/* The door wall: the TV on its arm by the foot of the bed, then the
   doorway, with the name on the shelf over it */
export function buildDoorWall(k: Kit) {
  const { screens, add, walls } = k;
  const s = walls.s.node;

  // The frame round the doorway: a jamb each side and the head over it.
  // There is no door: the doorway is a hole right through the wall
  // (shell.ts), open to the outdoors.
  const half = DOORWAY.w / 2;
  for (const side of [-1, 1]) {
    box(
      s,
      C.trim,
      [0.08, DOORWAY.h + 0.08, 0.03],
      [DOOR_X + side * (half + 0.04), 0, D - 0.015]
    );
  }
  box(s, C.trim, [DOORWAY.w, 0.08, 0.03], [DOOR_X, DOORWAY.h, D - 0.015]);
  // And the lining through the thickness of the wall: a board up each
  // side of the hole and one across under the head
  const lining = 0.02;
  for (const side of [-1, 1]) {
    box(
      s,
      C.trim,
      [lining, DOORWAY.h, T],
      [DOOR_X + side * (half - lining / 2), 0, D + T / 2]
    );
  }
  box(
    s,
    C.trim,
    [DOORWAY.w, lining, T],
    [DOOR_X, DOORWAY.h - lining, D + T / 2]
  );
  // Through the hole is the corridor outside the flat and the estate past
  // it (outside/doorway.ts). It is built in a holder turned to face into
  // the room, the way the window wall faces, and shows only on the pixels
  // of this sky picture on the outer face of the wall, so the lining in
  // front of it keeps its place.
  const beyond = group(s, [DOOR_X, 0, D]);
  beyond.rotation.y = Math.PI;
  outdoors(beyond);
  const doorway = picture(beyond, screens.skies.day.tex, DOORWAY.w, DOORWAY.h, [
    0,
    DOORWAY.h / 2,
    0.004 - T,
  ]);
  // The sun's shadows still need a back to the hole: left open, the soft
  // shadow smears light across the frame in jagged teeth. So a sheet across
  // the outer face that only the shadow pass draws.
  plain(
    s,
    new PlaneGeometry(DOORWAY.w, DOORWAY.h),
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      side: DoubleSide,
    }),
    [DOOR_X, DOORWAY.h / 2, D + T - 0.01]
  ).castShadow = true;
  // The shelf over the door, and the name
  const board: V3 = [1.02, 0.04, 0.22];
  box(
    top(k, "shelfDoor", s, board, [DOOR_X, 2.12, D - 0.11], "s"),
    C.trim,
    board,
    [0, 0, 0]
  );
  const sign = group(s, [DOOR_X, 2.16, D - 0.13]);
  box(sign, C.trim, [0.86, 0.22, 0.03], [0, 0, 0]);
  picture(
    sign,
    screens.sign.tex,
    0.8,
    0.19,
    [0, 0.11, -0.0165],
    Math.PI,
    false,
    0.03
  );
  toy(k, "sign", sign, {
    hit: [0.9, 0.26, 0.1],
    hitAt: [0, 0.11, 0],
    move: "rock",
    much: 0.3,
    cue: "signSwing",
    wall: "s",
    az: -150,
    zoom: 2.2,
  });

  box(s, C.black, [0.06, 0.06, 0.2], [TV_X, 1.4, D - 0.1]);
  const tv = turnedPart(s, [TV_X, 1.12, D - 0.22], TURN - 0.12);
  // The PRISM+ Q43-QE, the old 43 inch desk screen, now the TV: next to no
  // bezel, and the small logo dot under the screen
  box(tv, C.black, [0.032, 0.552, 0.967], [0, 0.02, 0], { corner: 0.012 });
  picture(
    tv,
    screens.tv.tex,
    0.955,
    0.537,
    [0.0175, 0.2905, 0],
    TURN,
    false,
    0.008
  );
  ball(tv, C.grey, 0.005, [0.017, 0.024, 0]);
  add("tv", tv, {
    hit: [0.2, 0.7, 1.14],
    hitAt: [0.03, 0.31, 0],
    top: 0.8,
    zoom: 2.6,
    az: -150,
    wall: "s",
    dur: 1.5,
    cue: "tv",
    react: (p) => {
      screens.tv.draw(easeOutCubic(p));
      tv.scale.setScalar(1 + 0.05 * arc(part(p, 0, 0.3)));
    },
  });
  return { doorway };
}
