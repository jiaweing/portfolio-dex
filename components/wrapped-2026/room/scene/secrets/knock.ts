import { easeInOutCubic, easeOutCubic, lerp } from "@/lib/math";
import { C, D, DOOR_X, type Kit, TURN } from "../builders/base";
import { swinger } from "../builders/toys";
import { group, part } from "../builders/util";
import { box, cyl, oklch, type V3 } from "../kit";
import { arc } from "../motion";
import { pressFor, streak } from "./hub";

/* Knock knock. Knock three times on either desk and somebody knocks back
   from the other side of the door. It opens, a pizza box comes sliding in
   across the floor, and it shuts again. The box stays: press it and the lid
   comes up. */

/** Where the box comes to rest, and where it starts: in the dark of the
    doorway, behind the door */
const REST: V3 = [DOOR_X + 0.5, 0, D - 0.72];
const START: V3 = [DOOR_X + 0.06, 0, D + 0.1];
const AWAY = 60;

const card = oklch(0.8, 0.07, 72);
const crust = oklch(0.76, 0.11, 70);
const cheese = oklch(0.88, 0.14, 92);

/** When the three knocks come back, in seconds from the visitor's third */
const BACK = [1.15, 1.37, 1.59];
const OPENS = 2.2;
const SLIDES = 2.75;
const SHUTS = 4.4;
const LENGTH = 5.3;

export function buildKnock(k: Kit) {
  const hub = k.secrets;
  const { root } = k;

  const pizza = group(root, REST, true);
  pizza.rotation.y = 0.3;
  box(pizza, card, [0.3, 0.032, 0.3], [0, 0, 0], { r: 0.004 });
  // What is in it: one slice already gone
  cyl(pizza, crust, [0.128, 0.128, 0.01], [0, 0.03, 0]);
  cyl(pizza, cheese, [0.11, 0.11, 0.004], [0, 0.039, 0]);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.4;
    cyl(
      pizza,
      C.red,
      [0.02, 0.02, 0.003],
      [Math.cos(a) * 0.065, 0.042, Math.sin(a) * 0.065]
    );
  }
  box(pizza, card, [0.11, 0.016, 0.11], [0.062, 0.03, 0.062], {
    rot: [0, 0.78, 0],
  });
  // The lid, hinged along the back
  const lid = group(pizza, [0, 0.033, -0.15], true);
  box(lid, card, [0.3, 0.012, 0.3], [0, 0, 0.15], { r: 0.004 });
  // On the lid: a round red pizza with a bite out of it
  cyl(lid, C.red, [0.085, 0.085, 0.002], [0, 0.012, 0.15]);
  cyl(lid, card, [0.036, 0.036, 0.002], [0.066, 0.0132, 0.205]);
  for (const [x, z] of [
    [-0.03, 0.12],
    [0.022, 0.118],
    [-0.012, 0.176],
  ]) {
    cyl(lid, cheese, [0.013, 0.013, 0.002], [x, 0.0134, z]);
  }
  k.add("pizza", pizza, {
    collect: false,
    hit: [0.34, 0.12, 0.34],
    hitAt: [0, 0.05, 0],
    top: 0.3,
    zoom: 1.6,
    dur: 0.6,
    ...swinger(
      (open) => {
        lid.rotation.x = -1.9 * open;
      },
      "boxShut",
      "boxOpen"
    ),
  });

  /** In the room, or nowhere to be seen or pressed */
  const put = (here: boolean) => {
    pizza.visible = here;
    pizza.position.x = REST[0];
    pizza.position.z = here ? REST[2] : AWAY;
  };
  let placed = false;
  let at = -1;
  let mine = false;
  let step = 0;

  streak(hub, ["desk", "desk2"], 3, 2.2, () => {
    if (hub.show) {
      return;
    }
    if (hub.still) {
      put(true);
      hub.found("knock");
      return;
    }
    hub.show = "knock";
    at = hub.time;
    step = 0;
    // From the bed side: past the chair, with the crate out of the way
    hub.tell.look([DOOR_X + 0.3, 0.6, D - 0.5], 150, 2.5);
  });

  const door = () => k.refs.door;
  const isShut = () => (door()?.rotation.y ?? 0) < 0.2;

  /** The things that happen once each, in order, as their moments come */
  const beats: [number, () => void][] = [
    [BACK[0], () => hub.tell.cue("knockBack")],
    [
      OPENS,
      () => {
        mine = isShut();
        if (mine) {
          pressFor(k, "door");
        }
      },
    ],
    [
      SHUTS,
      () => {
        if (mine && !isShut()) {
          pressFor(k, "door");
        }
        hub.found("knock");
      },
    ],
  ];

  k.idles.push((time) => {
    if (!placed) {
      // Only now, once the room has worked out where its name tag goes
      placed = true;
      put(hub.had.has("knock"));
    }
    if (at < 0) {
      return;
    }
    const t = time - at;
    while (step < beats.length && t >= beats[step][0]) {
      beats[step][1]();
      step += 1;
    }
    // The door jumps in its frame at each knock
    const leaf = door();
    if (leaf && t < OPENS && isShut()) {
      const jolt = BACK.reduce((n, b) => n + arc(part(t, b, b + 0.14)), 0);
      leaf.rotation.y = 0.035 * jolt;
    }
    if (t >= SLIDES) {
      const q = easeOutCubic(part(t, SLIDES, SLIDES + 1.1));
      pizza.visible = true;
      pizza.position.x = lerp(START[0], REST[0], q);
      pizza.position.z = lerp(START[2], REST[2], q);
      pizza.rotation.y = lerp(-TURN, 0.3, easeInOutCubic(q));
    }
    if (t >= LENGTH) {
      hub.show = null;
      at = -1;
    }
  });
}
