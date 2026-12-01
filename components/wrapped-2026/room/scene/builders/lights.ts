import { box, cyl, FOIL_SPEED, foilAt, oklch, type V3 } from "../kit";
import { approach } from "../motion";
import { softBox } from "../soft";
import { C, DESK_LEFT, type Kit, ROOM, TURN, TV_X } from "./base";
import { group } from "./util";
import { breathe, wash } from "./wash";

/* The screens throw a soft cool light onto what is in front of them: the
   desk under the PRISM+ and the Acer, and the floor under the TV. It dips and
   lifts a little, slowly, the way a screen does as what is on it changes. */
export function buildScreenGlow(k: Kit) {
  const { root, idles } = k;
  const cool = oklch(0.86, 0.07, 235);
  const spots = [
    {
      mat: wash(root, 1.15, 0.5, [1.38, 0.7726, 0.56], [-TURN, 0, 0]),
      power: 0.24,
    },
    {
      mat: wash(root, 0.66, 0.4, [3.07, 0.7726, 0.5], [-TURN, 0, 0]),
      power: 0.2,
    },
    // The screens stood on end: the one at the right of the main desk, and
    // the Acer beside the Dell
    {
      mat: wash(root, 0.42, 0.36, [2.2, 0.7726, 0.6], [-TURN, 0, 0]),
      power: 0.16,
    },
    {
      mat: wash(root, 0.38, 0.34, [3.55, 0.7726, 0.52], [-TURN, 0, 0]),
      power: 0.16,
    },
    {
      mat: wash(
        root,
        1.3,
        1.0,
        [TV_X - 0.14, 0.004, ROOM.d - 0.85],
        [-TURN, 0, 0]
      ),
      power: 0.16,
    },
  ];
  for (const spot of spots) {
    spot.mat.color.copy(cool);
  }
  idles.push((time) => {
    spots.forEach((spot, i) => {
      const flicker = 0.82 + 0.18 * breathe(time, 1.6 + i * 0.4, i * 1.7);
      spot.mat.opacity = spot.power * flicker;
    });
  });
}

/* The rainbow light stick: a tall bar on its own little foot, standing on the
   floor in the corner left of the main desk. Its colour turns slowly, and the
   light it gives off washes over the floor, both walls of the corner and the
   end of the desk in the same colour. */
export function buildFloorLight(k: Kit) {
  const { root, walls, foil, idles, add } = k;
  const at: V3 = [0.11, 0, 0.2];
  const tall = 1.46;
  const stick = group(root, at, true);
  cyl(stick, C.black, [0.09, 0.1, 0.022], [0, 0, 0]);
  cyl(stick, C.black, [0.016, 0.016, 0.05], [0, 0.022, 0]);
  // Made lying along x and stood up, so the rainbow runs up its length
  const bar = foil(
    stick,
    softBox([tall, 0.045, 0.045], { r: 0.02 }),
    [0, 0.07 + tall / 2, 0],
    0,
    0.6,
    [0, 0, TURN]
  );
  box(stick, C.black, [0.05, 0.02, 0.05], [0, 0.07 + tall, 0], {
    r: 0.008,
  });
  // Switched off, the bar goes dark and its light leaves the walls. So it
  // does with the room's lights off at the switch by the door.
  const unlit = group(stick, [0, 0, 0], true);
  box(unlit, C.coal, [0.045, tall, 0.045], [0, 0.07, 0], { r: 0.02 });
  unlit.visible = false;
  let lampOn = true;
  let lit = 1;
  add("lamp", stick, {
    collect: false,
    hit: [0.14, 1.56, 0.14],
    hitAt: [0, 0.8, 0],
    top: 1.7,
    zoom: 2.6,
    dur: 0.3,
    tap: () => {
      lampOn = !lampOn;
    },
    cue: () => (lampOn ? "lampOn" : "lampOff"),
  });

  const washes = [
    // On the floor round its foot
    {
      mat: wash(root, 1.3, 1.3, [0.36, 0.004, 0.42], [-TURN, 0, 0]),
      power: 0.62,
      hue: 0.12,
    },
    // Up the left wall and the window wall, either side of the corner
    {
      mat: wash(walls.w.node, 1.2, 1.9, [0.004, 0.86, 0.36], [0, TURN, 0]),
      power: 0.5,
      hue: 0.3,
    },
    {
      mat: wash(walls.n.node, 1.2, 1.9, [0.4, 0.86, 0.004]),
      power: 0.5,
      hue: 0.45,
    },
    // Over the left end of the desk
    {
      mat: wash(
        root,
        0.7,
        0.7,
        [DESK_LEFT + 0.16, 0.7725, 0.32],
        [-TURN, 0, 0]
      ),
      power: 0.38,
      hue: 0.25,
    },
  ];
  idles.push((time, dt) => {
    const on = lampOn && k.power.on;
    bar.visible = on;
    unlit.visible = !on;
    lit = approach(lit, on ? 1 : 0, dt, 9);
    const glow = (0.78 + 0.22 * breathe(time, 0.9)) * lit;
    for (const w of washes) {
      // The same travel as the foil on the bar, a step behind each other
      w.mat.color.copy(foilAt(time * FOIL_SPEED + w.hue));
      w.mat.opacity = w.power * glow;
    }
  });
}
