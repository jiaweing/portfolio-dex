import { Color, type Mesh, Vector3 } from "three";
import { clamp, easeInOutCubic, hash, smoothstep, TAU } from "@/lib/math";
import { FIRE } from "../effects/embers";
import { INK } from "../kit";
import { type Burst, drawBurst, drawJet, type Jet, type Shock } from "./fx";
import type { LiveKit, LiveShow } from "./kit";
import {
  AZ0,
  BIG,
  CUES,
  CUTOFF,
  DAY,
  DODGE,
  DOWN,
  FIELD,
  JUMP,
  LIFT,
  NOZZLES,
  planBlasts,
  planShocks,
  RAM,
  ROCKS,
  RUBBLE,
  SMOKE,
  SPACE,
  UNDER,
  WARP,
  WHITE,
} from "./launch-plan";
import { buildFlame, buildRock, type Flame, STONE } from "./models";
import { bump, knock, ramp, track } from "./timing";

/* Liftoff. The room is a rocket: it lights its engines, climbs out of the
   sky into the dark, weaves through four rocks, rams the fifth, jumps home
   at warp speed and comes down on its own flames. The timings and what goes
   off when are in launch-plan.ts. */

/** The big rock turns up this long before the room rams it */
const LOOMS = 1.6;

export function createLaunch(k: LiveKit): LiveShow {
  const { s, paper, fx, sparks, puffs, rings, lamp, props } = k;
  const C = s.centre;

  let made: { flames: Flame[]; rocks: Mesh[]; big: Mesh } | undefined;
  /** Across the picture and toward it, as the asteroid shot sees them */
  const across = new Vector3();
  const toward = new Vector3();
  const spot = new Vector3();
  const way = new Vector3();
  const shard = new Vector3();
  const ramAt = new Vector3();
  const pad = new Vector3();
  const top = new Color();
  const mid = new Color();
  const low = new Color();
  let blasts: Burst[] = [];
  let shocks: Shock[] = [];
  const smoke: Jet[] = [1, -1].map((side) => ({
    from: new Vector3(),
    along: new Vector3(),
    n: 15,
    spread: 1.3,
    size: 0.6,
    rate: 0.75,
    inks: SMOKE,
    seed: 20 + side * 7,
    swell: true,
  }));

  const build = () => {
    const flames = NOZZLES.map(([x, z]) => {
      const f = buildFlame();
      f.flame.position.set(x, UNDER, z);
      // On the room itself, so they tip and fall with it
      s.root.add(f.flame);
      return f;
    });
    const rocks = ROCKS.map((_r, i) =>
      buildRock(paper, 30 + i * 13, true, STONE)
    );
    const big = buildRock(paper, 97, true, STONE);
    for (const rock of [...rocks, big]) {
      rock.visible = false;
    }
    s.scene.add(...rocks, big);
    return { flames, rocks, big };
  };

  const start = () => {
    made ??= build();
    k.basis(AZ0 + 0.25, 18);
    across.copy(k.right);
    toward.copy(k.dir);
    ramAt
      .copy(C)
      .addScaledVector(across, 2.8)
      .setY(C.y + 0.2);
    pad.set(C.x, UNDER - 0.4, C.z);
    blasts = planBlasts(ramAt);
    shocks = planShocks(ramAt, C);
  };

  /** How hard the engines burn: on the way up, and again to land */
  const climbBurn = (T: number) =>
    ramp(T, 0, 0.45) * (1 - ramp(T, CUTOFF, CUTOFF + 0.3));
  const landBurn = (T: number) =>
    ramp(T, WHITE + 0.2, WHITE + 0.6) * (1 - ramp(T, DOWN, DOWN + 0.25));
  const dodge = (T: number) => (T > FIELD && T < 12.2 ? track(DODGE, T) : 0);
  /** How far through the jump home, 0 to 1 */
  const jump = (T: number) => (T < WHITE ? ramp(T, WARP, WHITE - 0.6) : 0);

  const engines = (T: number, gone: boolean) => {
    if (!made) {
      return 0;
    }
    // Climbing in the rocks, it burns to push itself up
    const push =
      T > FIELD && T < RAM
        ? clamp((dodge(T + 0.05) - dodge(T - 0.05)) / 0.5)
        : 0;
    const burn = Math.max(climbBurn(T), landBurn(T), push * 0.8);
    const long = T > WHITE ? 3.6 : 2.6 + 1.6 * ramp(T, LIFT, 3);
    made.flames.forEach((f, i) => {
      f.flame.visible = burn > 0.01 && !gone;
      const wide = NOZZLES[i][2] * burn * (0.92 + 0.08 * Math.sin(T * 41 + i));
      const flick =
        0.85 + 0.15 * Math.sin(T * 47 + i * 2) + 0.08 * Math.sin(T * 83 + i);
      f.flame.scale.set(wide, long * burn * flick, wide);
    });
    lamp.color.copy(FIRE.outer);
    lamp.position.set(C.x, s.root.position.y - 1.4, C.z);
    lamp.intensity = 11 * burn;
    if (burn < 0.05 && T > CUTOFF && T < WHITE) {
      // Out in the dark, one cold light from over the camera's shoulder
      lamp.color.copy(INK.paper3);
      lamp.position
        .copy(C)
        .addScaledVector(toward, 7)
        .setY(C.y + 4);
      lamp.intensity = 16;
    }
    return burn;
  };

  /** The four that miss, the one that does not, and the grit between */
  const rocks = (T: number, gone: boolean) => {
    if (!made) {
      return;
    }
    made.rocks.forEach((rock, i) => {
      const [at, high, fast, deep, big] = ROCKS[i];
      const x = (at - T) * fast;
      rock.visible = Math.abs(x) < 17 && T > FIELD - 0.4 && !gone;
      rock.position
        .copy(C)
        .addScaledVector(across, x)
        .addScaledVector(toward, deep);
      rock.position.y += high + 0.2 * Math.sin(T * 2 + i);
      rock.scale.setScalar(big);
      rock.rotation.set(T * (1.5 + i * 0.4), T * 1.1 + i, i);
    });
    const { big } = made;
    big.visible = T > RAM - LOOMS && T < RAM && !gone;
    big.position.copy(C).addScaledVector(across, 2.4 + BIG + (RAM - T) * 10);
    big.position.y += 0.2;
    big.scale.setScalar(BIG);
    big.rotation.set(T * 0.9, T * 0.6, 0.3);

    const some =
      ramp(T, FIELD - 0.4, FIELD + 0.4) * (1 - ramp(T, WARP - 0.5, WARP));
    if (some > 0) {
      for (let i = 0; i < 30; i++) {
        const fast = 6 + 9 * hash(i + 1);
        const x = ((((hash(i) * 40 - (T - FIELD) * fast) % 40) + 40) % 40) - 20;
        spot
          .copy(C)
          .addScaledVector(across, x)
          .addScaledVector(toward, (hash(i + 3) - 0.5) * 6);
        spot.y += (hash(i + 2) - 0.5) * 12;
        const size = (0.05 + 0.1 * hash(i + 4)) * some;
        shard.set(size * 2.2, size, size * 0.7);
        sparks.put(spot, shard, RUBBLE[i % 3]);
      }
    }
    for (const b of blasts) {
      drawBurst(sparks, T, b);
    }
  };

  /** The smoke it leaves on the pad, and the dust it lands in */
  const clouds = (T: number) => {
    const billow = ramp(T, 0, 0.3) * (1 - ramp(T, 2.6, 3.4));
    if (billow > 0) {
      // The pad falls away below as the room climbs
      const sunk = 7 * ramp(T, LIFT, 3.4) ** 2;
      smoke.forEach((jet, i) => {
        jet.from.copy(pad).setY(pad.y - sunk);
        jet.along
          .copy(across)
          .multiplyScalar(i === 0 ? 3.6 : -3.6)
          .setY(-0.5);
        drawJet(puffs, T, jet, billow);
      });
    }
    const p = (T - DOWN) / 1.4;
    if (p > 0 && p < 1) {
      const out = 1 - (1 - p) ** 3;
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU + hash(i) * 0.4;
        way.set(Math.cos(a), 0, Math.sin(a));
        spot.set(C.x, UNDER + 0.15, C.z).addScaledVector(way, 2.1 + 3.6 * out);
        spot.y += 0.5 * Math.sin(p * Math.PI) * hash(i + 5);
        puffs.put(spot, 0.5 * (1 - p) * (0.6 + hash(i + 9)), SMOKE[i % 3]);
      }
    }
  };

  /** Lifted, tipped, knocked, stretched, dropped and squashed, in that order */
  const fly = (T: number, burn: number) => {
    const climbing = ramp(T, LIFT, 2.6) * (1 - ramp(T, CUTOFF, CUTOFF + 0.8));
    const climb =
      T > LIFT && T < CUTOFF + 0.2
        ? track(
            [
              [LIFT, 0],
              [3, 0.7],
              [CUTOFF + 0.2, 0],
            ],
            T
          )
        : 0;
    const weave = dodge(T);
    const lean = (dodge(T + 0.05) - dodge(T - 0.05)) / 0.1;
    const fall = T >= WHITE ? 10 * (1 - ramp(T, WHITE, DOWN)) ** 2 : 0;
    const hit = -0.9 * knock(T, RAM, 0.9);
    const roll = TAU * easeInOutCubic(ramp(T, RAM, RAM + 1));
    const w = jump(T) ** 2;
    const q = T - DOWN;
    const squash = q >= 0 ? 0.22 * Math.exp(-q * 6) * Math.cos(q * 17) : 0;
    k.pose(
      across.x * hit,
      climb +
        weave +
        fall +
        0.02 * Math.sin(T * 63) * burn +
        0.05 * Math.sin(T * 39) * w -
        // Squashed onto its base, not about its middle
        squash * (C.y - UNDER),
      across.z * hit,
      0.03 * Math.sin(T * 1.3) * climbing,
      0.035 * Math.sin(T * 1.7) * climbing - lean * 0.06 + roll,
      1 + 0.45 * w + squash * 0.5,
      1 - 0.16 * w - squash,
      1 - 0.16 * w + squash * 0.5
    );
  };

  const sky = (T: number, time: number) => {
    const dark = smoothstep(ramp(T, 2.2, 6.2));
    const w = jump(T);
    top.copy(DAY.top).lerp(SPACE.top, dark).lerp(JUMP.top, w);
    mid.copy(DAY.mid).lerp(SPACE.mid, dark).lerp(JUMP.mid, w);
    low.copy(DAY.low).lerp(SPACE.low, dark).lerp(JUMP.low, w);
    const alpha =
      ramp(T, LIFT - 0.2, LIFT + 0.6) * (1 - ramp(T, WHITE, WHITE + 0.2));
    if (T < CUTOFF + 0.2) {
      k.paint(
        {
          alpha,
          top,
          mid,
          low,
          streak: 0.8 - 0.5 * dark,
          dir: [0, -1],
          speed: 1.2 + 2.6 * ramp(T, LIFT, 3.5),
          inks: [INK.paper3, INK.paper3, INK.cyan, INK.paper],
          stars: ramp(T, 4.6, 6.2),
        },
        time
      );
    } else if (T < WARP) {
      k.paint(
        {
          alpha,
          top,
          mid,
          low,
          streak: 0.2,
          dir: [-1, 0],
          speed: 0.8,
          inks: [INK.paper3, INK.cyan, INK.amber, INK.pink],
          stars: 1,
        },
        time
      );
    } else {
      k.paint(
        {
          alpha,
          top,
          mid,
          low,
          streak: 0.45 + 0.55 * w,
          radial: true,
          speed: 1.2 + 3.4 * w,
          inks: [INK.amber, INK.pink, INK.cyan, INK.lime],
          stars: 1 - w,
        },
        time
      );
    }
  };

  const camera = (T: number) => {
    const fit = s.fit();
    if (T < LIFT) {
      // Low, side on, with room under it for the flames
      k.aim(1, AZ0 + 0.2, 8, fit * 1.55, C.x, C.y - 0.7, C.z);
    } else if (T < CUTOFF + 0.2) {
      k.aim(
        2,
        AZ0 - 0.3 + 0.05 * (T - LIFT),
        26,
        fit * 1.5,
        C.x,
        C.y - 0.3,
        C.z
      );
    } else if (T < FIELD) {
      // The engines stop, and for a second nothing happens at all
      k.aim(3, AZ0 + 0.1, 20, fit * 2.1, C.x, C.y, C.z);
    } else if (T < WARP) {
      k.aim(4, AZ0 + 0.25, 18, fit * 1.85, C.x, C.y, C.z);
    } else if (T < WHITE) {
      fx.pace = 2.2;
      k.aim(5, AZ0 - 0.1, 22, fit * (1.75 - 0.4 * jump(T)), C.x, C.y, C.z);
    } else {
      k.aim(6, AZ0 + 0.15, 22, fit * 1.32, C.x, C.y + 0.2, C.z);
    }
  };

  const step = (T: number, time: number, out: number) => {
    const gone = out > 0.25;
    const burn = engines(T, gone);
    rocks(T, gone);
    clouds(T);
    fly(T, burn);
    for (const shock of shocks) {
      rings.draw(T, shock, s.camera);
    }
    sky(T, time);

    const w = jump(T);
    fx.night = T > 3 && T < WHITE ? 1 : null;
    fx.glow = 2.2 * w;
    let passing = 0;
    for (const [at] of ROCKS) {
      passing = Math.max(passing, knock(T, at - 0.12, 0.45));
    }
    fx.shake =
      climbBurn(T) * (0.012 - 0.008 * ramp(T, LIFT, 5)) +
      0.009 * passing +
      0.036 * knock(T, RAM, 1.1) +
      (T > WARP && T < WHITE ? 0.003 + 0.011 * w : 0) +
      0.006 * landBurn(T) +
      0.03 * knock(T, DOWN, 0.9);
    // Into the white, and out of it over home
    k.flash(
      Math.max(
        0.8 * knock(T, RAM, 0.6),
        T < WHITE
          ? ramp(T, WHITE - 0.7, WHITE) ** 2
          : 1 - ramp(T, WHITE, WHITE + 0.8)
      )
    );
    if (T > DOWN + 0.3) {
      k.confetti();
    }
    camera(T);
  };

  return {
    cues: CUES,
    start,
    step,
    late(T) {
      // Out there nothing is held down: it all drifts off the floor
      const adrift =
        ramp(T, CUTOFF + 0.1, CUTOFF + 1.1) * (1 - ramp(T, WHITE - 0.4, WHITE));
      if (adrift > 0) {
        for (const p of props.list) {
          const lift =
            ((0.2 + 0.5 * p.dice) / (1 + p.bulk * 0.5) +
              Math.sin(T * 0.9 + p.dice * 20) * 0.04) *
            adrift;
          props.place(p, lift, adrift, T);
        }
        return;
      }
      props.jolt(
        0.26 * bump(T, DOWN, DOWN + 0.4),
        0.016 * climbBurn(T) + 0.01 * landBurn(T),
        T
      );
    },
    end() {
      if (!made) {
        return;
      }
      for (const f of made.flames) {
        f.flame.visible = false;
      }
      for (const rock of [...made.rocks, made.big]) {
        rock.visible = false;
      }
    },
  };
}
