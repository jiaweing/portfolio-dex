import { easeOutCubic } from "@/lib/math";
import { ball, box, type V3 } from "../kit";
import { arc } from "../motion";
import { buildDoorVoid } from "../outside/door-void";
import { C, D, DOOR_X, type Kit, TURN, TV_X } from "./base";
import { swinger, top, toy } from "./toys";
import { group, part, picture, turnedPart } from "./util";

/* The door wall: the TV on its arm by the foot of the bed, then the door,
   with the name on the shelf over it */
export function buildDoorWall(k: Kit) {
  const { screens, add, walls } = k;
  const s = walls.s.node;

  // The frame round the doorway: a jamb each side and the head over it,
  // with the doorway itself left open
  for (const side of [-1, 1]) {
    box(s, C.trim, [0.08, 2.08, 0.03], [DOOR_X + side * 0.47, 0, D - 0.015]);
  }
  box(s, C.trim, [0.86, 0.08, 0.03], [DOOR_X, 2.0, D - 0.015]);
  // What is out there: the void the room floats in, a night full of stars
  const opening = buildDoorVoid(k, s, { x: DOOR_X, z: D, w: 0.86, h: 2.0 });
  // The door itself, hung on its left edge. A press opens it into the room,
  // and the next shuts it.
  const door = group(s, [DOOR_X - 0.43, 0, D - 0.04], true);
  box(door, C.white, [0.86, 2.0, 0.05], [0.43, 0, 0]);
  box(door, C.cream, [0.6, 0.7, 0.012], [0.43, 1.1, -0.028]);
  box(door, C.cream, [0.6, 0.7, 0.012], [0.43, 0.22, -0.028]);
  box(door, C.grey, [0.12, 0.03, 0.05], [0.75, 1.0, -0.05]);
  k.refs.door = door;
  add("door", door, {
    collect: false,
    hit: [0.9, 2.04, 0.12],
    hitAt: [0.43, 1.02, -0.02],
    top: 2.2,
    zoom: 3,
    // Looked at from the hinge's far side: the door swings open out of the
    // way, so the doorway and what is out there are in full view
    az: 150,
    wall: "s",
    dur: 0.8,
    ...swinger(
      (open) => {
        door.rotation.y = 1.15 * open;
        opening(open);
      },
      "doorShut",
      "creak"
    ),
  });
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
}
