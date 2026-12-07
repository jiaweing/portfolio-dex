import { Quaternion, Vector3 } from "three";
import { DEG, easeInOutCubic, smoothstep } from "@/lib/math";
import { HOME_AZ } from "../builders/base";
import { INK, oklch } from "../kit";
import type { Shock } from "./fx";
import type { Cue, LiveKit, LiveShow } from "./kit";
import { buildPlanet } from "./models";
import { knock, ramp, track } from "./timing";

/* Adrift. The monitors lose their picture and the whole room slips its
   moorings: out among the stars, tipping and bobbing, while a ringed paper
   planet sails past behind it and comets go by. Then the signal comes back
   and the room jumps home in one white flash. */

/** The cut to the planet coming up behind the room */
const PLANET = 5;
/** The cut to the room a long way off, small among the stars */
const FAR = 10;
/** The jump home, under a flash */
const JUMP = 13.6;
const HOME = 14;
/** When each comet goes by */
const COMETS = [3.3, 7.3, 11.3];
const COMET_LIFE = 1.1;

const SKY = {
  top: oklch(0.1, 0.045, 272),
  mid: oklch(0.17, 0.08, 286),
  low: oklch(0.26, 0.11, 304),
};
const AHEAD = new Vector3(0, 0, 1);
const UNDER = -0.41;

const CUES: Cue[] = [
  { at: 0, say: "Signal lost", sfx: "crack" },
  { at: 1.7, say: "Adrift", sfx: "lift" },
  ...COMETS.map((at) => ({ at, sfx: "whoosh" as const })),
  { at: PLANET + 0.5, say: "Hello, neighbour" },
  { at: 12.4, say: "Signal found", sfx: "charge" },
  { at: JUMP, sfx: "warp" },
  { at: HOME, sfx: "land" },
];

export function createDrift(k: LiveKit): LiveShow {
  const { s, paper, fx, sparks, rings, st } = k;
  const C = s.centre;

  let planet: ReturnType<typeof buildPlanet> | undefined;
  const spot = new Vector3();
  const along = new Vector3();
  const thin = new Vector3();
  const quat = new Quaternion();
  let shocks: Shock[] = [];

  const start = () => {
    if (!planet) {
      planet = buildPlanet(paper);
      planet.planet.visible = false;
      s.scene.add(planet.planet);
    }
    const heart = new Vector3(C.x, C.y + 0.3, C.z);
    shocks = [
      { at: HOME, life: 1, from: heart, r0: 0.5, r1: 9, ink: INK.paper3 },
      {
        at: HOME + 0.12,
        life: 1.1,
        from: heart,
        r0: 0.4,
        r1: 6.5,
        ink: INK.cyan,
      },
      {
        at: HOME,
        life: 1.2,
        from: new Vector3(C.x, UNDER + 0.03, C.z),
        r0: 1.6,
        r1: 7.5,
        ink: INK.paper2,
        flat: true,
      },
    ];
  };

  /** A spot on the picture, far behind the room: `x` and `y` are in half
      picture heights from its middle */
  const behind = (x: number, y: number, out: Vector3) => {
    const half = s.view.size / 2;
    return out
      .copy(s.view.target)
      .addScaledVector(k.right, x * half)
      .addScaledVector(k.up, y * half)
      .addScaledVector(k.dir, -11);
  };

  /** The planet sails across the whole way, from off the left to off the
      right, behind the room. It is as big on the picture whatever the shot,
      like the moon. */
  const world = (T: number, amount: number) => {
    if (!planet) {
      return;
    }
    planet.planet.visible = amount > 0.01;
    if (!planet.planet.visible) {
      return;
    }
    const wide = s.aspect();
    const x = track(
      [
        [0, -1.9],
        [PLANET, -0.75],
        [FAR, 0.35],
        [JUMP, 1.15],
      ],
      T
    );
    const y = 0.42 - 0.1 * ramp(T, 0, JUMP);
    behind(x * wide, y, planet.planet.position);
    // Smaller on a phone, so its ring stays on the screen
    const size = 0.17 * s.view.size * Math.min(1, 0.55 + 0.5 * wide);
    planet.planet.scale.setScalar(Math.max(0.001, size * amount));
    planet.spin.rotation.y = T * 0.3;
  };

  /** Something small and bright going by, from the top left down */
  const comets = (T: number, amount: number) => {
    const wide = s.aspect();
    const unit = s.view.size / 8;
    for (let i = 0; i < COMETS.length; i++) {
      const p = (T - COMETS[i]) / COMET_LIFE;
      if (p <= 0 || p >= 1) {
        continue;
      }
      const live = Math.sin(p * Math.PI) * amount;
      const x0 = (-0.9 + i * 0.5) * wide;
      const y0 = 0.95 - i * 0.12;
      behind(x0 + 1.5 * wide * p, y0 - 0.8 * p, spot);
      along
        .copy(k.right)
        .multiplyScalar(1.5 * wide)
        .addScaledVector(k.up, -0.8)
        .normalize();
      quat.setFromUnitVectors(AHEAD, along);
      thin.set(0.05 * unit, 0.05 * unit, 1.5 * unit * live + 0.001);
      sparks.put(spot, thin, INK.paper3, quat);
      spot.addScaledVector(along, 1.5 * unit * live);
      sparks.put(spot, 0.14 * unit * live, INK.cyan);
    }
  };

  const camera = (T: number, on: number) => {
    const fit = s.fit();
    if (T < PLANET) {
      // Pulling back as it leaves
      k.aim(
        1,
        HOME_AZ + 0.15 + 0.02 * T,
        22,
        fit * (1.2 + 0.5 * on),
        C.x,
        C.y + 0.6,
        C.z
      );
    } else if (T < FAR) {
      // Low, looking up past the room at what is coming up behind it
      k.aim(
        2,
        HOME_AZ - 0.45 + 0.025 * (T - PLANET),
        9,
        fit * 1.55,
        C.x,
        C.y + 1.5,
        C.z
      );
    } else if (T < JUMP) {
      // A long way off: one small lit room and a great deal of nothing
      k.aim(3, HOME_AZ + 0.5, 27, fit * 2.6, C.x, C.y + 0.9, C.z);
    } else {
      // Cut under the flash, so it is home on a new shot
      k.aim(4, HOME_AZ + 0.1, 22, fit * 1.42, C.x, C.y + 0.3, C.z);
    }
  };

  const step = (T: number, time: number, out: number) => {
    const on = smoothstep(T / 2.4) * (1 - ramp(T, JUMP, JUMP + 0.08));
    const amount = on * (1 - easeInOutCubic(out));
    k.basis(s.view.az, s.view.el / DEG);

    // The picture tears on the way out, then comes back
    if (T < 2.2 && time - st.glitchAt > 0.09) {
      st.glitchAt = time;
      st.clean = false;
      s.screens.glitch(0.9 * (1 - T / 2.2), Math.floor(time * 11));
    } else if (T >= 2.2 && !st.clean) {
      st.clean = true;
      s.screens.glitch(0, 0);
    }

    // The room tips and bobs about its own middle, and lands with a bounce
    const q = T - HOME;
    const squash = q > 0 ? 0.07 * Math.exp(-q * 6) * Math.cos(q * 16) : 0;
    k.pose(
      0,
      0.35 * on + Math.sin(T * 0.6) * 0.16 * on,
      0,
      Math.sin(T * 0.45) * 0.07 * on,
      Math.sin(T * 0.33 + 1) * 0.09 * on,
      1 + squash * 0.5,
      1 - squash,
      1 + squash * 0.5
    );
    world(T, amount);
    comets(T, amount);
    for (const shock of shocks) {
      rings.draw(T, shock, s.camera);
    }

    fx.night = on > 0.02 ? 1 : null;
    fx.glow = 0.8 * on;
    fx.pace = 1.3;
    fx.light = 1 + 0.9 * knock(T, HOME, 0.5);
    fx.shake =
      0.006 * ramp(T, 0, 0.3) * (1 - ramp(T, 0.3, 2.2)) +
      0.012 * ramp(T, 12.4, JUMP) * (1 - ramp(T, JUMP, JUMP + 0.1)) +
      0.03 * knock(T, HOME, 0.9);
    // White out for the jump: up fast, gone as it lands
    k.flash(ramp(T, JUMP - 0.3, JUMP) * (1 - ramp(T, JUMP + 0.15, HOME + 0.5)));
    k.paint(
      {
        alpha: ramp(T, 0.2, 1.8) * (1 - ramp(T, JUMP + 0.05, JUMP + 0.5)),
        ...SKY,
        streak: 0.14 + 0.6 * ramp(T, 12.4, JUMP),
        speed: 0.12 + 2.2 * ramp(T, 12.4, JUMP),
        dir: [-1, -0.12],
        inks: [INK.paper3, INK.cyan, INK.pink, INK.paper3],
        stars: 1,
      },
      time
    );
    if (T > HOME + 0.3) {
      k.confetti();
    }
    camera(T, on);
  };

  return {
    cues: CUES,
    start,
    step,
    end() {
      if (planet) {
        planet.planet.visible = false;
      }
    },
  };
}
