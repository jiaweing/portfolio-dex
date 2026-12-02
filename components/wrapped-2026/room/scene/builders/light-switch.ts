import { MeshBasicMaterial, SphereGeometry } from "three";
import { box, INK, oklch } from "../kit";
import { ownLight } from "../lights-out";
import { flip } from "../power";
import { C, type Kit } from "./base";
import { group, plain } from "./util";

/** How far the rocker tips one way or the other */
const TIP = 0.16;
/** The plate: square, the way switches are here, a little over life size so
    it reads from across the room */
const PLATE = 0.1;
/** Where it sits on the window wall: by the main desk, just right of the
    light stick in the corner, at the height a hand reaches for it */
const AT: [number, number, number] = [0.52, 1.28, 0];

/* The light switch, on the window wall by the main desk, where the home view
   looks straight at it: a dark square plate with one white rocker, standing
   out on the cream wall. A press turns every light in the room off, or back
   on: the ceiling strip, the lamps, the light stick, the fairy lights, the
   neon, the light bars and the LEDs on the gear, with the screens asleep
   at a faint glow (lights-out.ts). What is left comes in through the
   window, by the visitor's own clock (core/switched.ts, core/window-light.ts). The lights button over the
   room does the same, and the rocker follows it. A small amber light comes
   on in the plate while the room is dark, so the switch can be found again;
   it is the one light the switch never turns down. */
export function buildLightSwitch(k: Kit) {
  const { walls, power, add, idles } = k;
  const n = walls.n.node;
  // On the wall, facing into the room: the room is on the +z side of it
  const plate = group(n, AT, true);
  box(plate, C.black, [PLATE, PLATE, 0.012], [0, -PLATE / 2, 0.006], {
    r: 0.004,
    corner: 0.014,
  });
  box(
    plate,
    oklch(0.36, 0.014, 280),
    [PLATE - 0.012, PLATE - 0.012, 0.002],
    [0, -(PLATE - 0.012) / 2, 0.012]
  );
  const rocker = group(plate, [0, 0, 0.013], true);
  box(rocker, C.white, [0.034, 0.058, 0.01], [0, -0.029, 0.005], {
    r: 0.003,
    corner: 0.006,
  });
  const amber = new MeshBasicMaterial({ color: INK.amber });
  ownLight(amber);
  const dot = plain(plate, new SphereGeometry(0.005, 10, 8), amber, [
    0,
    PLATE / 2 - 0.013,
    0.014,
  ]);
  let shown: boolean | null = null;
  const show = () => {
    shown = power.on;
    rocker.rotation.x = power.on ? TIP : -TIP;
    dot.visible = !power.on;
  };
  show();
  // The lights button over the room can flip it too: the rocker follows
  idles.push(() => {
    if (shown !== power.on) {
      show();
    }
  });
  add("lightSwitch", plate, {
    collect: false,
    fixed: true,
    hit: [0.18, 0.2, 0.08],
    hitAt: [0, 0, 0.03],
    top: 0.14,
    zoom: 3,
    wall: "n",
    dur: 0.3,
    tap: () => {
      flip(power);
      show();
    },
    cue: () => (power.on ? "lightSwitch" : "lightSwitchOff"),
  });
}
