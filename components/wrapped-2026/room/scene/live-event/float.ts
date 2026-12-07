import { Vector3 } from "three";
import { hash, smoothstep } from "@/lib/math";
import { HOME_AZ } from "../builders/base";
import { INK, oklch } from "../kit";
import type { Shock } from "./fx";
import type { Cue, LiveKit, LiveShow } from "./kit";
import { knock, ramp } from "./timing";

/* Gravity takes a break. Everything that is not fixed to a wall lets go of
   the floor, the small things first, and turns over slowly in the air while
   the room itself drifts up off the ground. Then gravity comes back all at
   once and the lot lands together. */

/** Gravity comes back */
const ON = 11.2;
/** And everything has landed */
const LAND = ON + 0.5;
const MOTES = 44;
/** The underside of the room, where the dust rings out */
const UNDER = -0.41;

const SKY = {
  top: oklch(0.36, 0.13, 300),
  mid: oklch(0.6, 0.15, 345),
  low: oklch(0.85, 0.1, 75),
};
const FOIL = [INK.amber, INK.pink, INK.magenta, INK.cyan, INK.lime];

const CUES: Cue[] = [
  { at: 0, say: "Gravity off", sfx: "lift" },
  { at: 4.7, say: "Hold your coffee" },
  { at: 8.4, sfx: "lift" },
  { at: ON, say: "Gravity on" },
  { at: LAND, sfx: "land" },
  { at: LAND + 0.06, sfx: "hit" },
];

export function createFloat(k: LiveKit): LiveShow {
  const { s, fx, sparks, rings, props } = k;
  const C = s.centre;
  const spot = new Vector3();
  let shocks: Shock[] = [];

  const start = () => {
    const floor = new Vector3(C.x, UNDER + 0.03, C.z);
    const heart = new Vector3(C.x, C.y, C.z);
    shocks = [
      {
        at: LAND,
        life: 1.2,
        from: floor,
        r0: 1.6,
        r1: 7.5,
        ink: INK.paper2,
        flat: true,
      },
      { at: LAND, life: 0.9, from: heart, r0: 0.6, r1: 8, ink: INK.paper3 },
      {
        at: LAND + 0.12,
        life: 1,
        from: heart,
        r0: 0.4,
        r1: 6,
        ink: INK.pink,
      },
    ];
  };

  /** How much of it is off: up over the first seconds, gone in half a one */
  const off = (T: number) => smoothstep(T / 1.8) * (1 - ramp(T, ON, LAND) ** 2);

  /** Bright scraps rising through the room for as long as it lasts */
  const motes = (T: number, a: number) => {
    for (let i = 0; a > 0.01 && i < MOTES; i++) {
      const up = (hash(i) * 3.4 + T * (0.16 + hash(i + 7) * 0.3)) % 3.4;
      spot.set(
        C.x + (hash(i + 30) - 0.5) * 4.6,
        C.y - 1.4 + up + 0.55 * a,
        C.z + (hash(i + 60) - 0.5) * 3.6
      );
      sparks.put(spot, 0.03 * a * (0.5 + hash(i + 90)), FOIL[i % FOIL.length]);
    }
  };

  const camera = (T: number) => {
    const fit = s.fit();
    if (T < 4.4) {
      k.aim(1, HOME_AZ + 0.08 + 0.05 * T, 24, fit * 1.3, C.x, C.y + 0.75, C.z);
    } else if (T < 8.2) {
      // In close on the desks, where the small things are turning over
      k.aim(2, HOME_AZ - 0.22 + 0.03 * (T - 4.4), 29, fit * 0.72, 2, 1.75, 1);
    } else {
      k.aim(
        3,
        HOME_AZ + 0.5 - 0.035 * (T - 8.2),
        16,
        fit * 1.5,
        C.x,
        C.y + 0.7,
        C.z
      );
    }
  };

  const step = (T: number, time: number, _out: number) => {
    const a = off(T);
    const q = T - LAND;
    // The room goes up too, tips a little, and lands with a bounce
    const squash = q > 0 ? 0.08 * Math.exp(-q * 6) * Math.cos(q * 16) : 0;
    k.pose(
      0,
      0.6 * a + Math.sin(T * 0.9) * 0.07 * a,
      0,
      Math.sin(T * 0.5) * 0.05 * a,
      Math.sin(T * 0.37 + 1) * 0.07 * a,
      1 + squash * 0.5,
      1 - squash,
      1 + squash * 0.5
    );
    motes(T, a);
    for (const shock of shocks) {
      rings.draw(T, shock, s.camera);
    }
    fx.light = 1 - 0.14 * a + 0.5 * knock(T, LAND, 0.4);
    fx.glow = 1.5 * a;
    fx.pace = 1.2;
    fx.shake = 0.03 * knock(T, LAND, 0.9);
    k.flash(0.45 * knock(T, LAND, 0.35));
    k.paint(
      {
        alpha: ramp(T, 0, 1.1),
        ...SKY,
        streak: 0.5 * a,
        speed: 0.45,
        dir: [0, 1],
        inks: [INK.paper3, INK.pink, INK.amber, INK.cyan],
        stars: 0.45,
      },
      time
    );
    if (T > LAND + 0.25) {
      k.confetti();
    }
    camera(T);
  };

  return {
    cues: CUES,
    start,
    step,
    /** Runs after the room has placed its things, so this has the last word */
    late(T) {
      props.list.forEach((p, i) => {
        // Whatever hangs on a wall that is out of the way stays put
        if (!p.node.parent?.visible) {
          return;
        }
        const light = 1 / (1 + p.bulk * 0.45);
        if (T >= LAND) {
          // Down: one bounce, the light things highest
          const q = T - LAND;
          const hop =
            0.16 * light * Math.exp(-q * 4.5) * Math.abs(Math.sin(q * 13));
          props.place(p, hop, 0, T);
          return;
        }
        // The small things let go first, and the last is up within seconds
        const wait = (i / Math.max(1, props.list.length)) * 1.9;
        const up = smoothstep((T - wait) / 2.3);
        const fall = ramp(T, ON + p.dice * 0.14, LAND) ** 2;
        const e = up * (1 - fall);
        const rise = (p.free ? 0.42 + 0.85 * p.dice : 0.16) * light;
        const lift = rise * e + Math.sin(T * 0.9 + i) * 0.05 * e;
        props.place(p, lift, e, T);
      });
    },
    end() {
      // Nothing of its own to put away: the room puts its things back
    },
  };
}
