import { Color, Euler, Quaternion, Vector3 } from "three";
import { DEG, easeOutCubic, hash, TAU } from "@/lib/math";
import { HOME_AZ } from "../builders/base";
import { INK, oklch } from "../kit";
import { easeBack } from "../motion";
import { type Burst, drawBurst, type Shock } from "./fx";
import type { Cue, LiveKit, LiveShow } from "./kit";
import { buildRift, buildSeed } from "./models";
import type { Prop } from "./props";
import { knock, ramp } from "./timing";

/* The rift. A hole tears open in the air over the room and pulls everything
   in, the small things first, then the furniture, then the room. For two
   seconds there is nothing but the dark and one spark, beating. Then it all
   comes back out at once. */

const OPEN = 1;
const PULL = 2.3;
/** The last thing is on its way this long after the first */
const PULL_SPAN = 4.9;
const TRIP = 2.5;
const TAKE = 8.4;
const DARK = 10;
const BEATS = [10.9, 11.6];
const BANG = 12.2;
const WIDE = 1.9;

const SKY = {
  top: oklch(0.13, 0.06, 300),
  mid: oklch(0.23, 0.12, 312),
  low: oklch(0.33, 0.14, 286),
};
const BLACK = new Color(0, 0, 0);
const FOIL = [INK.amber, INK.pink, INK.magenta, INK.cyan, INK.lime];
const AHEAD = new Vector3(0, 0, 1);

const CUES: Cue[] = [
  { at: 0.1, say: "Rift opening", sfx: "crack" },
  { at: OPEN, sfx: "rumble" },
  { at: PULL, say: "Hold on", sfx: "suck" },
  { at: TAKE, sfx: "suck" },
  ...BEATS.map((at) => ({ at, sfx: "heart" as const })),
  { at: BANG, sfx: "boom" },
];

export function createRift(k: LiveKit): LiveShow {
  const { s, fx, sparks, rings, lamp, props } = k;
  const C = s.centre;

  let made:
    | { hole: ReturnType<typeof buildRift>; seed: ReturnType<typeof buildSeed> }
    | undefined;
  /** Where the hole is: over the room, a little back */
  const W = new Vector3();
  const pull = new Vector3();
  const spot = new Vector3();
  const from = new Vector3();
  const to = new Vector3();
  const seg = new Vector3();
  const thin = new Vector3();
  const there = new Vector3();
  const turn = new Euler();
  const quat = new Quaternion();
  let blasts: Burst[] = [];
  let shocks: Shock[] = [];

  const start = () => {
    if (!made) {
      made = { hole: buildRift(s.mats), seed: buildSeed() };
      s.scene.add(made.hole.rift, made.seed.seed);
    }
    W.set(C.x, C.y + 5, C.z - 0.3);
    const heart = new Vector3(C.x, C.y + 0.4, C.z);
    blasts = [
      {
        at: BANG,
        life: 1.8,
        from: heart,
        n: 80,
        reach: 8.5,
        size: 0.2,
        inks: FOIL,
        seed: 11,
      },
      {
        at: BANG,
        life: 2.2,
        from: heart,
        n: 60,
        reach: 6.5,
        size: 0.36,
        drop: 2.5,
        inks: [INK.paper3, INK.magenta, INK.cyan, INK.indigo],
        seed: 500,
        shard: true,
      },
      {
        at: BANG + 0.15,
        life: 1.3,
        from: heart,
        n: 40,
        reach: 5,
        size: 0.26,
        inks: [INK.paper3, INK.amber],
        seed: 900,
      },
    ];
    shocks = [
      { at: BANG, life: 1.1, from: heart, r0: 0.5, r1: 10, ink: INK.paper3 },
      {
        at: BANG + 0.1,
        life: 1.2,
        from: heart,
        r0: 0.4,
        r1: 8,
        ink: INK.magenta,
      },
      {
        at: BANG + 0.25,
        life: 1.3,
        from: heart,
        r0: 0.3,
        r1: 6,
        ink: INK.cyan,
      },
      {
        at: BANG,
        life: 1.2,
        from: new Vector3(C.x, -0.4, C.z),
        r0: 1,
        r1: 7,
        ink: INK.paper2,
        flat: true,
      },
    ];
  };

  /** The hole itself: cracks first, then it tears wide and turns */
  const hole = (T: number, gone: boolean) => {
    if (!made) {
      return 0;
    }
    const { rift, cracks, outer, paperEdge, rim, hole: dark } = made.hole;
    const open = easeBack(ramp(T, OPEN, OPEN + 0.7));
    const swell = 1 + 0.5 * ramp(T, TAKE, DARK) ** 2;
    const shut = 1 - ramp(T, DARK, DARK + 0.12);
    rift.visible = T > 0.05 && shut > 0 && !gone;
    rift.position.copy(W);
    rift.quaternion.copy(s.camera.quaternion);
    rift.scale.setScalar(Math.max(0.001, WIDE * swell * shut));
    cracks.scale.setScalar(Math.max(0.001, easeOutCubic(ramp(T, 0.1, 0.9))));
    cracks.rotation.z = 0.3 + T * 0.06;
    for (const part of [outer, paperEdge, rim, dark]) {
      part.scale.setScalar(Math.max(0.001, open));
    }
    outer.rotation.z = T * 0.5;
    paperEdge.rotation.z = -T * 0.8;
    rim.rotation.z = T * 1.5;
    return open * shut;
  };

  /** One fork of lightning from the hole down into the room. `dice` picks
      where it lands and how it kinks. */
  const bolt = (dice: number, ink: Color) => {
    const { right, up } = k;
    from.copy(W).addScaledVector(right, (hash(dice + 1) - 0.5) * 1.6);
    to.set(
      C.x + (hash(dice + 2) - 0.5) * 3.4,
      2.5,
      C.z + (hash(dice + 3) - 0.5) * 2.6
    );
    spot.copy(from);
    for (let j = 1; j <= 7; j++) {
      there.copy(from).lerp(to, j / 7);
      if (j < 7) {
        there
          .addScaledVector(right, (hash(dice + j * 2.1) - 0.5) * 0.8)
          .addScaledVector(up, (hash(dice + j * 3.3) - 0.5) * 0.4);
      }
      seg.copy(there).sub(spot);
      const long = seg.length();
      quat.setFromUnitVectors(AHEAD, seg.normalize());
      thin.set(0.075, 0.075, long / 2);
      spot.add(there).multiplyScalar(0.5);
      sparks.put(spot, thin, ink, quat);
      spot.copy(there);
    }
  };

  /** The dust in the air, winding up into the hole */
  const dust = (T: number) => {
    const { right, up } = k;
    const some = ramp(T, OPEN, OPEN + 1) * (1 - ramp(T, DARK - 0.3, DARK));
    for (let i = 0; some > 0 && i < 46; i++) {
      const p = (hash(i) + T * (0.3 + 0.3 * hash(i + 1))) % 1;
      const a = hash(i + 2) * TAU + p * 5;
      const far = (1 - p) * 5.5 + 0.3;
      spot
        .copy(W)
        .addScaledVector(right, Math.cos(a) * far)
        .addScaledVector(up, Math.sin(a) * far);
      sparks.put(spot, (0.02 + 0.07 * (1 - p)) * some, FOIL[i % FOIL.length]);
    }
  };

  /** Lightning, a new set of forks many times a second, and the dust */
  const weather = (T: number) => {
    k.basis(s.view.az, s.view.el / DEG);
    if (T > PULL - 0.4) {
      const flick = Math.floor(T * 14);
      for (let b = 0; b < 3; b++) {
        const dice = flick * 3.7 + b * 7.7;
        if (hash(dice) >= 0.5) {
          bolt(dice, b === 0 ? INK.cyan : INK.paper3);
        }
      }
    }
    dust(T);
  };

  /** In the dark: one spark where the room was, beating, then swelling */
  const spark = (T: number, gone: boolean) => {
    if (!made) {
      return;
    }
    const { seed, dot, halo } = made.seed;
    seed.visible = T > DARK + 0.25 && T < BANG + 0.05 && !gone;
    if (!seed.visible) {
      return;
    }
    seed.position.copy(s.view.target);
    seed.quaternion.copy(s.camera.quaternion);
    seed.scale.setScalar(s.view.size / 8);
    let thump = 0;
    let spread = 0;
    for (const at of BEATS) {
      thump = Math.max(thump, knock(T, at, 0.45));
      const p = (T - at) / 0.7;
      if (p > 0 && p < 1) {
        spread = p;
      }
    }
    dot.scale.setScalar(
      0.05 + 0.13 * thump + 0.7 * ramp(T, BANG - 0.22, BANG) ** 3
    );
    halo.scale.setScalar(0.1 + 1.9 * spread);
    halo.material.opacity = spread > 0 ? (1 - spread) ** 1.5 : 0;
  };

  /** The room goes last: up, stretched thin, and in */
  const room = (T: number) => {
    if (T >= BANG) {
      const q = T - BANG;
      k.pose(0, 0, 0, 0, 0, 1 + 0.3 * Math.exp(-q * 5) * Math.cos(q * 15));
      return;
    }
    const r = ramp(T, TAKE, DARK) ** 2;
    const m = ramp(T, DARK - 0.6, DARK) ** 2;
    const small = 1 - 0.97 * ramp(T, DARK - 0.5, DARK) ** 2;
    pull.copy(W).sub(C).multiplyScalar(m);
    k.pose(
      pull.x,
      pull.y + 1.2 * r * (1 - m),
      pull.z,
      0.1 * Math.sin(T * 7.3) * r,
      0.12 * Math.sin(T * 9) * r,
      (1 - 0.35 * r) * small,
      (1 + 0.5 * r) * small,
      (1 - 0.35 * r) * small
    );
  };

  const camera = (T: number) => {
    const fit = s.fit();
    if (T < PULL + 0.1) {
      k.aim(1, HOME_AZ + 0.1, 13, fit * 1.85, C.x, C.y + 2.3, C.z);
    } else if (T < 5.6) {
      // In over the room, as its things start to leave it
      k.aim(2, HOME_AZ - 0.3, 22, fit * 1.5, C.x, C.y + 1.7, C.z);
    } else if (T < DARK) {
      k.aim(
        3,
        HOME_AZ + 0.4 + 0.03 * (T - 5.6),
        12,
        fit * 1.8,
        C.x,
        C.y + 2.3,
        C.z
      );
    } else {
      // Cut in the dark, so it comes back on a new shot
      fx.pace = 1.2;
      k.aim(
        4,
        HOME_AZ + 0.1,
        22,
        fit * (T < BANG ? 1.3 : 1.42),
        C.x,
        C.y + 0.3,
        C.z
      );
    }
  };

  /** Before it shuts: dim, shaking harder, lit from the hole, under a sky
      that winds into it */
  const pulling = (T: number, time: number, open: number) => {
    fx.night = T > 0.4 ? 1 : null;
    fx.light = 1 - 0.45 * ramp(T, OPEN, 8);
    fx.shake = 0.002 * open + 0.013 * ramp(T, PULL, DARK - 0.2);
    lamp.color.copy(INK.magenta);
    lamp.position.copy(W).setY(W.y - 1.3);
    lamp.intensity = 10 * open;
    k.flash(ramp(T, DARK - 0.1, DARK + 0.05), BLACK);
    k.paint(
      {
        alpha: ramp(T, 0.2, 1.3),
        ...SKY,
        streak: 0.85 * ramp(T, OPEN, 3),
        radial: true,
        twist: 2.2,
        speed: -(0.6 + 1.7 * ramp(T, OPEN, 9)),
        centre: k.onScreen(W),
        inks: [INK.magenta, INK.cyan, INK.paper3, INK.indigo],
        stars: 0.5,
        glow: 0.9 * open,
        glowInk: INK.magenta,
      },
      time
    );
  };

  /** Shut: nothing at all but two beats. Then everything at once. */
  const after = (T: number) => {
    if (T < BANG) {
      fx.night = 1;
      fx.shake =
        0.006 * knock(T, BEATS[0], 0.3) + 0.008 * knock(T, BEATS[1], 0.3);
      k.flash(1, BLACK);
      return;
    }
    fx.light = 1 + 1.3 * knock(T, BANG, 0.6);
    fx.shake = 0.038 * knock(T, BANG, 1.2);
    lamp.color.copy(INK.paper3);
    lamp.position.set(C.x, C.y + 1.5, C.z);
    lamp.intensity = 30 * knock(T, BANG, 0.9);
    k.flash(1 - ramp(T, BANG, BANG + 0.9));
    if (T > BANG + 0.3) {
      k.confetti();
    }
  };

  const step = (T: number, time: number, out: number) => {
    const gone = out > 0.25;
    const open = hole(T, gone);
    spark(T, gone);
    room(T);
    for (const b of blasts) {
      drawBurst(sparks, T, b);
    }
    for (const shock of shocks) {
      rings.draw(T, shock, s.camera);
    }
    if (T < DARK + 0.1) {
      weather(T);
      pulling(T, time, open);
    } else {
      after(T);
    }
    camera(T);
  };

  /** One thing on its way up the hole: spiralling, tumbling, shrinking */
  const taken = (p: Prop, e: number) => {
    props.toLocal(p, W, there);
    const a = p.dice * TAU + e * 8;
    const wide = Math.sin(e * Math.PI) * (0.5 + 0.6 * p.dice);
    p.node.position.copy(p.p0).lerp(there, e ** 2.2);
    p.node.position.x += Math.cos(a) * wide;
    p.node.position.z += Math.sin(a) * wide;
    turn.set(e * 6 * (p.dice + 0.3), e * 9 * p.dice, e * 4);
    p.node.quaternion.setFromEuler(turn).multiply(p.q0);
    const left = e >= 1 ? 0.0001 : 1 - 0.96 * ramp(e, 0.72, 1) ** 1.5;
    p.node.scale.copy(p.s0).multiplyScalar(left);
  };

  /** And on its way back, thrown out from the middle of the room */
  const thrown = (p: Prop, T: number) => {
    const wait = p.dice * 0.35;
    const e = ramp(T, BANG + wait, BANG + wait + 0.7);
    props.toLocal(p, C, there);
    p.node.position.copy(there).lerp(p.p0, easeBack(e));
    turn.set((1 - e) * 5 * p.dice, (1 - e) * 7, (1 - e) * 3 * p.dice);
    p.node.quaternion.setFromEuler(turn).multiply(p.q0);
    p.node.scale.copy(p.s0).multiplyScalar(Math.min(1, 0.05 + e * 1.5));
  };

  return {
    cues: CUES,
    start,
    step,
    late(T) {
      const n = props.list.length;
      props.list.forEach((p, i) => {
        // Whatever hangs on a wall that is out of the way stays put
        if (!p.node.parent?.visible) {
          return;
        }
        if (T >= BANG) {
          thrown(p, T);
          return;
        }
        const goes = PULL + (i / n) * PULL_SPAN;
        const e = ramp(T, goes, goes + TRIP);
        if (e > 0) {
          taken(p, e);
          return;
        }
        // Not yet: it only chatters where it stands
        const nervous = ramp(T, goes - 1.2, goes);
        props.place(
          p,
          0.02 * nervous * Math.abs(Math.sin(T * 33 + p.dice * 9)),
          0,
          T
        );
      });
    },
    end() {
      if (made) {
        made.hole.rift.visible = false;
        made.seed.seed.visible = false;
      }
    },
  };
}
