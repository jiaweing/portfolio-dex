import { type Color, Vector3 } from "three";
import { DEG, easeOutCubic, hash, TAU } from "@/lib/math";
import { HOME_AZ } from "../builders/base";
import { foilAt, INK, oklch } from "../kit";
import { arc, easeBack } from "../motion";
import { anyWay, drawJet, type Jet } from "./fx";
import type { Cue, LiveKit, LiveShow } from "./kit";
import { dotsOf } from "./newyear-dots";
import { knock, ramp } from "./timing";

/* New Year. Night falls over the room and it counts the last ten seconds
   down out loud, timed to the real clock. On nought the year goes up in
   lights over the roof, the room jumps, and the sky goes off: shell after
   shell, a finale, and one last gold one that hangs and falls. See
   new-year.ts for when, and whose midnight it is. */

/** The countdown: ten numbers and a breath before them */
const LEAD = 10.6;
const FINALE = 9.4;
const LAST = 13.1;
/** The year hangs in the sky this long: it is gone as the finale starts,
    which then has the whole sky */
const YEAR_OFF = 9;
/** How big the picture is for most of it, in room heights that fit */
const VIEW = 1.78;
/** The year sits this far up the picture from its middle, and its dots are
    never bigger than this */
const SIGN_UP = 0.27;
const DOT = 0.34;

const SKY = {
  top: oklch(0.1, 0.05, 272),
  mid: oklch(0.17, 0.09, 284),
  low: oklch(0.27, 0.12, 300),
};
/** Two inks a shell: the ball, and the smaller one inside it */
const PAIRS: Color[][] = [
  [INK.amber, INK.paper3],
  [INK.pink, INK.magenta],
  [INK.cyan, INK.paper3],
  [INK.lime, INK.green],
  [INK.magenta, INK.indigo],
  [INK.paper3, INK.amber],
  [INK.indigo, INK.cyan],
];
/** The year's gradient, a step at a time */
const FOIL = Array.from({ length: 24 }, (_, i) => foilAt(i / 24));

/* When each shell bursts: two at midnight, then one every so often, then
   the finale, when they come five to the second, and the last */
const TIMES: number[] = [0.05, 0.3];
for (let t = 1.2, i = 0; t < FINALE - 0.3; i++) {
  TIMES.push(t);
  t += 0.34 + 0.26 * hash(i * 3.3);
}
for (let t = FINALE + 0.2; t < LAST - 0.5; t += 0.21) {
  TIMES.push(t);
}
TIMES.push(LAST);
/** Seconds a shell climbs before it bursts */
const RISE = 0.9;

const COUNT: Cue[] = [
  ...Array.from({ length: 10 }, (_, i) => ({
    at: i - 10,
    say: String(10 - i),
    sfx: "tick" as const,
    count: true,
  })),
  { at: -RISE + 0.05, sfx: "whistle" },
];

const CUES: Cue[] = [
  { at: 0, say: "Happy New Year", sfx: "boom" as const },
  ...TIMES.map((at) => ({ at: at + 0.01, sfx: "firework" as const })),
  // Filled in by the interface: whose midnight it is
  { at: 2.6, say: "{place}" },
  { at: FINALE, say: "One more time" },
  { at: LAST - RISE, sfx: "whistle" as const },
].sort((a, b) => a.at - b.at);

type Kind = "ball" | "ring" | "willow";

interface Shell {
  at: number;
  from: Vector3;
  top: Vector3;
  reach: number;
  n: number;
  size: number;
  inks: Color[];
  kind: Kind;
  /** Seconds it hangs in the air, and how far it has fallen by the end */
  life: number;
  drop: number;
  /** A willow drags a tail of this many behind every scrap */
  tails: number;
  seed: number;
  big: boolean;
}

/** The sky as the home view sees it, measured once for this screen */
interface Sky {
  fit: number;
  az: number;
  /** How far to either side of the room there is to play with */
  across: number;
  /** Wider than tall: a desk, not a phone */
  wide: boolean;
  /** The height of the year's bottom edge */
  under: number;
  C: Vector3;
}

/** Where a shell bursts: how far across, from -1 to 1, and how high. While
    the year hangs there the shells keep clear of it: to either side on a
    wide screen, under it on a tall one. */
function place(at: number, i: number, reach: number, sky: Sky) {
  if (at === LAST) {
    return { x: 0, y: 3.3 + sky.fit * 0.62 };
  }
  const dice = hash(i * 5.1 + 1);
  const y = 3.3 + sky.fit * 0.56 * hash(i * 7.7 + 3);
  if (at >= YEAR_OFF) {
    return { x: dice * 2 - 1, y };
  }
  if (sky.wide) {
    return { x: (i % 2 === 0 ? -1 : 1) * (0.68 + 0.32 * dice), y };
  }
  return { x: dice * 2 - 1, y: Math.min(y, Math.max(3.4, sky.under - reach)) };
}

/** One shell: where it goes up and bursts, how big, and in which inks */
function layOut(at: number, i: number, sky: Sky): Shell {
  const { fit, az, across, C } = sky;
  const last = at === LAST;
  const big = i < 2 || last;
  // The last one is the widest, and made of finer stuff
  const wide = last ? 1.4 : 1;
  const reach = (big ? 3 : 1.7 + hash(i * 1.9 + 4)) * wide * (fit / 8) ** 0.5;
  const size = big ? 0.3 : 0.23;
  const { x, y } = place(at, i, reach, sky);
  const back = -2.6 + 3 * hash(i * 2.3 + 2);
  const top = new Vector3(
    C.x + Math.cos(az) * x * across + Math.sin(az) * back,
    y,
    C.z - Math.sin(az) * x * across + Math.cos(az) * back
  );
  const round: Kind = i % 4 === 1 ? "ring" : "ball";
  return {
    at,
    from: new Vector3(top.x - x * 0.6, -0.6, top.z),
    top,
    reach,
    n: big ? 62 : 32,
    size: last ? 0.19 : size,
    inks: last ? PAIRS[0] : PAIRS[i % PAIRS.length],
    kind: last ? "willow" : round,
    life: last ? 2.9 : 2,
    drop: last ? 3.4 : 0.9,
    tails: last ? 3 : 1,
    seed: 40 + i * 13.7,
    big,
  };
}

export function createNewYear(k: LiveKit): LiveShow {
  const { s, fx, sparks, rings, lamp, props } = k;
  const C = s.centre;

  let shells: Shell[] = [];
  let fizzers: Jet[] = [];
  let year = dotsOf(new Date().getFullYear() + 1);
  let made = false;
  const spot = new Vector3();
  const way = new Vector3();
  const sign = new Vector3();
  const floor = new Vector3();

  /** Lays the shells out across the sky as the home view sees it, to fit
      this screen: wide on a desk, tall on a phone */
  const ensure = () => {
    if (made) {
      return;
    }
    made = true;
    year = dotsOf(k.st.run?.year ?? new Date().getFullYear() + 1);
    const fit = s.fit();
    const aspect = s.aspect();
    const span = fit * VIEW * aspect;
    const wide = aspect >= 1;
    const d = Math.min(DOT, (0.84 * span) / year.wide);
    const sky: Sky = {
      fit,
      az: HOME_AZ + 0.1,
      across: wide ? Math.min(8.5, 0.44 * span) : 0.36 * span,
      wide,
      under: C.y + 2.4 + SIGN_UP * fit * VIEW - 3.5 * d - 0.3,
      C,
    };
    floor.set(C.x, -0.42, C.z);
    shells = TIMES.map((at, i) => layOut(at, i, sky));
    // A sparkler at each corner of the roof, for the countdown
    fizzers = [0, 1, 2, 3].map((corner) => ({
      from: new Vector3(
        corner % 2 ? C.x * 2 : 0,
        2.7,
        corner < 2 ? 0 : C.z * 2
      ),
      along: new Vector3(0, 1.9, 0),
      n: 12,
      spread: 0.5,
      size: 0.1,
      rate: 1.5,
      inks: [INK.amber, INK.paper3, INK.pink],
      seed: 7 + corner * 31,
    }));
  };

  /** A shell on its way up: a bright head and a short tail */
  const climb = (T: number, sh: Shell) => {
    const q = (T - (sh.at - RISE)) / RISE;
    if (q <= 0 || q >= 1) {
      return;
    }
    for (let j = 0; j < 5; j++) {
      const at = easeOutCubic(Math.max(0, q - j * 0.035));
      spot.copy(sh.from).lerp(sh.top, at);
      spot.x += Math.sin(at * 9 + sh.seed) * 0.06;
      sparks.put(spot, 0.13 * (1 - j / 5), j === 0 ? INK.paper3 : INK.amber);
    }
  };

  /** Which way one scrap of a shell goes */
  const scatter = (sh: Shell, i: number, key: number) => {
    if (sh.kind !== "ring") {
      return anyWay(way, key);
    }
    // A hoop, tipped back a little, as the camera sees it
    const a = (i / sh.n) * TAU;
    return way
      .copy(k.right)
      .multiplyScalar(Math.cos(a))
      .addScaledVector(k.up, Math.sin(a) * 0.62)
      .addScaledVector(k.dir, Math.sin(a) * 0.5);
  };

  /** One scrap of a shell that has gone off, `p` of the way through its
      life: out fast, then hanging, falling and winking out. Every third one
      of a ball belongs to the smaller ball inside it, in the second ink. */
  const scrap = (T: number, sh: Shell, i: number, p: number) => {
    const key = sh.seed + i * 1.618;
    const inner = sh.kind === "ball" && i % 3 === 0 ? 1 : 0;
    scatter(sh, i, key);
    const out = 1 - (1 - p) ** 3.2;
    const far = sh.reach * (1 - 0.48 * inner) * (0.9 + 0.1 * hash(key + 5));
    const dark = p > 0.55 && hash(Math.floor(T * 16) + key) < 0.4;
    // Full size for most of its life, and gone quickly at the end
    const size =
      sh.size * (1 - p ** 2.4) * (dark ? 0.3 : 1) * (0.7 + 0.6 * hash(key + 9));
    for (let tail = 0; tail < sh.tails; tail++) {
      spot.copy(sh.top).addScaledVector(way, far * out * (1 - tail * 0.13));
      spot.y -= sh.drop * p * p * (1 - tail * 0.2);
      sparks.put(spot, size * (1 - tail * 0.3), sh.inks[inner]);
    }
  };

  /** And going off */
  const burst = (T: number, sh: Shell) => {
    const p = (T - sh.at) / sh.life;
    if (p <= 0 || p >= 1) {
      return;
    }
    for (let i = 0; i < sh.n; i++) {
      scrap(T, sh, i, p);
    }
  };

  /** The year, in lights: every dot flies out from one spot to its place,
      hangs there twinkling, and falls */
  const lights = (T: number) => {
    if (T <= 0 || T >= YEAR_OFF + 1.6) {
      return;
    }
    const wide = s.view.size * s.aspect();
    const d = Math.min(DOT, (0.84 * wide) / year.wide);
    sign.copy(s.view.target).addScaledVector(k.up, s.view.size * SIGN_UP);
    year.dots.forEach((dot, i) => {
      const e = easeBack(ramp(T, i * 0.006, 0.6 + i * 0.006));
      const fall = ramp(T, YEAR_OFF + 0.8 * hash(i + 3), YEAR_OFF + 1.6);
      spot
        .copy(sign)
        .addScaledVector(k.right, dot.x * d * e)
        .addScaledVector(k.up, dot.y * d * e);
      spot.y -= 3.5 * fall * fall;
      const size = d * 0.44 * (1 + 0.22 * Math.sin(T * 5 + i)) * (1 - fall);
      const ink = FOIL[Math.floor(dot.x * 0.9 + T * 3 + 240) % FOIL.length];
      sparks.put(spot, size * Math.min(1, e + 0.3), ink);
    });
  };

  /** How hard the last bang still rings, and which shell it was */
  const ringing = (T: number) => {
    let bang = 0;
    let last: Shell | undefined;
    for (const sh of shells) {
      if (sh.at > T) {
        break;
      }
      last = sh;
      bang = Math.max(bang, knock(T, sh.at, 0.55) * (sh.big ? 1 : 0.55));
    }
    return { bang, last };
  };

  /** The tick of a number in the countdown */
  const tick = (T: number) => {
    let beat = 0;
    for (let n = 1; n <= 10; n++) {
      beat = Math.max(beat, knock(T, -n, 0.6));
      rings.draw(
        T,
        {
          at: -n,
          life: 0.8,
          from: floor,
          r0: 0.6,
          r1: 5.4,
          ink: INK.amber,
          flat: true,
        },
        s.camera
      );
    }
    return beat;
  };

  const camera = (T: number) => {
    const fit = s.fit();
    const y = C.y + 2.4;
    if (T < 0) {
      // Low and wide, creeping in as the numbers run out
      const near = ramp(T, -LEAD, 0);
      k.aim(1, HOME_AZ + 0.12, 12, fit * (1.9 - 0.12 * near), C.x, y, C.z);
    } else if (T < 4.6) {
      k.aim(2, HOME_AZ - 0.22 + 0.02 * T, 10, fit * VIEW, C.x, y, C.z);
    } else if (T < FINALE) {
      const on = T - 4.6;
      k.aim(3, HOME_AZ + 0.4 - 0.03 * on, 14, fit * VIEW, C.x, y, C.z);
    } else {
      k.aim(4, HOME_AZ + 0.1, 9, fit * 1.95, C.x, y + 0.4, C.z);
    }
  };

  /** Everything in the sky, for a frame before midnight or after */
  const frame = (T: number, time: number, beat: number) => {
    ensure();
    k.basis(s.view.az, s.view.el / DEG);
    for (const sh of shells) {
      climb(T, sh);
      burst(T, sh);
      if (sh.big) {
        rings.draw(
          T,
          {
            at: sh.at,
            life: 0.9,
            from: sh.top,
            r0: 0.3,
            r1: sh.reach * 1.5,
            ink: sh.inks[0],
          },
          s.camera
        );
      }
    }
    lights(T);
    // The sparklers build through the countdown and are spent just after
    const fizz = ramp(T, -LEAD + 0.6, -2) * (1 - ramp(T, 0, 0.8));
    for (const jet of fizzers) {
      drawJet(sparks, T, jet, fizz);
    }
    const { bang, last } = ringing(T);
    fx.night = T > -LEAD + 0.3 ? 1 : null;
    fx.light = 0.8 + 0.55 * bang + 1.2 * knock(T, 0, 0.6);
    fx.glow = 0.45 + 0.7 * beat + 0.5 * bang;
    fx.shake = 0.012 * knock(T, 0, 0.9) + 0.004 * bang;
    if (last) {
      lamp.color.copy(last.inks[0]);
      lamp.position.copy(last.top);
      lamp.intensity = 16 * bang;
    }
    k.paint(
      {
        alpha: ramp(T, -LEAD + 0.2, -LEAD + 1.8),
        ...SKY,
        stars: 0.9,
        centre: last ? k.onScreen(last.top) : [0, 0.5],
        glow: 0.75 * bang,
        glowInk: last?.inks[0] ?? INK.amber,
        inks: [INK.paper3, INK.amber, INK.cyan, INK.pink],
      },
      time
    );
    camera(T);
  };

  /** How high the room is off the ground: one big jump for joy at
      midnight, and a little one with every shell of the finale */
  const hop = (T: number) => {
    let up = 0.5 * arc(ramp(T, 0, 0.7));
    if (T > FINALE) {
      up += 0.1 * ringing(T).bang;
    }
    return up;
  };

  return {
    cues: CUES,
    lead: LEAD,
    count: COUNT,
    before(T, time) {
      const beat = tick(T);
      frame(T, time, beat);
      k.flash(0.1 * beat, INK.amber);
      k.pose(0, 0, 0, 0, 0, 1 + 0.025 * beat);
    },
    start() {
      // Made again for each one: the year and the screen may have changed
      made = false;
      ensure();
    },
    step(T, time) {
      frame(T, time, 0);
      const up = hop(T);
      k.pose(0, up, 0, 0, 0, 1 + 0.07 * knock(T, 0, 0.5));
      k.flash(0.85 * (1 - ramp(T, 0, 0.55)));
      rings.draw(
        T,
        {
          at: 0,
          life: 1.1,
          from: floor,
          r0: 1,
          r1: 8,
          ink: INK.paper3,
          flat: true,
        },
        s.camera
      );
      if (T > 0.15) {
        k.confetti();
      }
    },
    late(T) {
      // Whatever is loose jumps with the room, a beat behind it
      props.jolt(0.7 * hop(T - 0.08), 0.015 * ringing(T).bang, T);
    },
    end() {
      made = false;
    },
  };
}
