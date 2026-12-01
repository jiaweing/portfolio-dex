import { ball, box, INK } from "../kit";
import { C, D, DOOR_X, type Kit } from "./base";
import { group } from "./util";

/** How far the rocker tips one way or the other */
const TIP = 0.16;

/* The light switch on the door wall, just past the door frame on the side
   the door opens from, under the TV. A press turns the room's own lights off:
   the ceiling strip, the desk lamp, the light stick and the fairy lights.
   What is left comes in from outside, by the visitor's own clock (see
   core/light.ts). The screens, the neon and the fans glow on regardless. A
   small amber dot lights on the plate while they are off, so it can be found
   again in the dark. */
export function buildLightSwitch(k: Kit) {
  const { walls, power, add } = k;
  const s = walls.s.node;
  // On the wall, facing into the room: the room is on the -z side of it
  const plate = group(s, [DOOR_X + 0.63, 1.0, D], true);
  box(plate, C.trim, [0.086, 0.12, 0.012], [0, -0.06, -0.006], {
    r: 0.004,
    corner: 0.012,
  });
  const rocker = group(plate, [0, 0, -0.012], true);
  box(rocker, C.white, [0.036, 0.064, 0.01], [0, -0.032, -0.005], {
    r: 0.003,
    corner: 0.006,
  });
  const dot = group(plate, [0, 0, 0], true);
  ball(dot, INK.amber, 0.0045, [0, 0.042, -0.013], { glow: true });
  const show = () => {
    rocker.rotation.x = power.on ? -TIP : TIP;
    dot.visible = !power.on;
  };
  show();
  add("lightSwitch", plate, {
    collect: false,
    fixed: true,
    hit: [0.14, 0.2, 0.08],
    hitAt: [0, 0, -0.03],
    top: 0.16,
    zoom: 3,
    az: -150,
    wall: "s",
    dur: 0.3,
    tap: () => {
      power.on = !power.on;
      show();
    },
    cue: () => (power.on ? "lightSwitch" : "lightSwitchOff"),
  });
}
