import { EqualStencilFunc, Euler, Quaternion, Vector3 } from "three";
import { easeInOutCubic, hash, smoothstep } from "@/lib/math";
import { HOME_AZ, WINDOW } from "../builders/base";
import { INK, type Mats, oklch } from "../kit";
import { WINDOW_STENCIL } from "../outside";
import { drawJet, type Jet, type Shock } from "./fx";
import type { Cue, LiveKit, LiveShow } from "./kit";
import { buildWhale } from "./models";
import { createPaper } from "./paper";
import { bump, knock, ramp, track } from "./timing";

/* The paper whale. Something the size of the street swims up behind the
   room under a sea of sky, comes level with the window and looks in, then
   rolls away, blows confetti over the roof and slaps its tail on the way
   out. */

/** The cut to the glass, to be looked at */
const NEAR = 5.6;
/** And back out, to see it go */
const AWAY = 10.6;
const BLOW = 12.3;
const SLAP = 15.4;
/** How far behind the window wall it swims */
const DEPTH = -2.6;
/** And how far behind the glass it is drawn, for the look through the
    window: nearer than the trees outside, and pressed thin to fit there */
const GLASS_DEPTH = -0.42;
const GLASS_THIN = 0.1;
const BIG = 1.2;
const FISH = 18;

const SKY = {
  top: oklch(0.27, 0.09, 262),
  mid: oklch(0.47, 0.12, 240),
  low: oklch(0.74, 0.1, 205),
};
const SPRAY = [INK.paper3, INK.cyan, INK.pink, INK.amber, INK.lime];

const CUES: Cue[] = [
  { at: 0, say: "Something big", sfx: "rumble" },
  { at: 3.2, sfx: "song" },
  { at: NEAR + 0.5, say: "It sees you" },
  { at: 8.1, sfx: "song" },
  { at: BLOW, say: "Thar she blows", sfx: "splash" },
  { at: SLAP, sfx: "hit" },
];

/** The same whale again, as the window shows it. The window is a hole that
    only what is drawn for it can be seen through (outside/through.ts), so
    this one is made of paper that draws on the glass and nowhere else. */
function buildGlassWhale(mats: Mats) {
  const paper = createPaper(mats);
  for (const mat of [paper.sheet, paper.crease, paper.ink, paper.white]) {
    mat.stencilWrite = true;
    mat.stencilRef = WINDOW_STENCIL;
    mat.stencilFunc = EqualStencilFunc;
  }
  const made = buildWhale(paper);
  made.whale.traverse((node) => {
    // After the sky and the estate, and never culled: it is only ever
    // looked at through the opening
    node.renderOrder = 44;
    node.frustumCulled = false;
  });
  return made;
}

export function createWhale(k: LiveKit): LiveShow {
  const { s, paper, fx, sparks, rings } = k;
  const C = s.centre;

  const swim = { x: -14, y: 2.5, tilt: 0, blink: 0 };
  let whale: ReturnType<typeof buildWhale> | undefined;
  let glass: ReturnType<typeof buildWhale> | undefined;
  const spot = new Vector3();
  const thin = new Vector3();
  const turn = new Euler();
  const quat = new Quaternion();
  const hole = new Vector3();
  const fluke = new Vector3();
  const spout: Jet = {
    from: hole,
    along: new Vector3(0.5, 4.4, 0.3),
    n: 54,
    spread: 1.7,
    size: 0.2,
    rate: 1.5,
    inks: SPRAY,
    seed: 31,
  };
  let shocks: Shock[] = [];

  const start = () => {
    if (!whale) {
      whale = buildWhale(paper);
      whale.whale.visible = false;
      s.scene.add(whale.whale);
    }
    if (!glass) {
      glass = buildGlassWhale(s.mats);
      glass.whale.visible = false;
      s.north.add(glass.whale);
    }
    shocks = [
      { at: BLOW, life: 1.1, from: hole, r0: 0.3, r1: 4.5, ink: INK.paper3 },
      {
        at: BLOW + 0.15,
        life: 1.2,
        from: hole,
        r0: 0.2,
        r1: 3.2,
        ink: INK.cyan,
      },
      { at: SLAP, life: 1, from: fluke, r0: 0.4, r1: 5, ink: INK.paper3 },
    ];
    // The window has to be open for it to look in
    s.holdCurtains(true);
  };

  /** Where it is: in from the left, slow past the glass, up and away */
  const place = (T: number, size: number) => {
    if (!whale) {
      return;
    }
    swim.x = track(
      [
        [0, -14],
        [NEAR, -1.2],
        [7.6, 0.55],
        [9.2, 1.1],
        [AWAY, 3.2],
        [BLOW + 0.6, 6],
        [SLAP, 8.6],
        [19, 20],
      ],
      T
    );
    // High over the roof coming and going, and down level with the glass
    // in between, so its eye is in the window
    swim.y =
      track(
        [
          [0, 2.6],
          [NEAR - 0.8, 2.4],
          [NEAR + 0.9, 1.74],
          [AWAY - 1.3, 1.74],
          [AWAY + 0.4, 2.6],
          [SLAP, 3.9],
          [19, 5],
        ],
        T
      ) +
      Math.sin(T * 0.7) * 0.1;
    swim.tilt =
      Math.sin(T * 0.7 + 1) * 0.035 + smoothstep((T - AWAY) / 4) * 0.2;
    // It blinks once, level with the glass
    swim.blink = Math.max(0, 1 - Math.abs(T - 8.5) / 0.16);
    const big = BIG * size;
    whale.whale.visible = true;
    whale.whale.position.set(swim.x, swim.y, DEPTH);
    whale.whale.rotation.z = swim.tilt;
    whale.whale.scale.setScalar(Math.max(0.001, big));
    // The tail beats harder as it leaves, and hardest for the slap
    const beat = 0.3 + 0.5 * bump(T, SLAP - 0.5, SLAP + 0.5);
    whale.tail.rotation.z = Math.sin(T * 2.2) * beat;
    whale.fins.forEach((fin, i) => {
      fin.rotation.x = Math.sin(T * 1.1 + i) * 0.16 * (i === 0 ? 1 : -1);
    });
    hole.set(swim.x + 1.1 * big, swim.y + 1.25 * big, DEPTH);
    fluke.set(swim.x - 4.2 * big, swim.y + 0.7 * big, DEPTH);
    if (!glass) {
      return;
    }
    // In the window only for the shot at the glass: from far off the two
    // would not line up
    glass.whale.visible = T > NEAR - 0.2 && T < AWAY + 0.2 && size > 0.02;
    glass.whale.position.set(swim.x, swim.y, GLASS_DEPTH);
    glass.whale.rotation.z = swim.tilt;
    glass.whale.scale.set(big, big, Math.max(0.001, big * GLASS_THIN));
    glass.tail.rotation.z = whale.tail.rotation.z;
    glass.fins.forEach((fin, i) => {
      fin.rotation.x = whale?.fins[i].rotation.x ?? 0;
    });
    for (const eye of glass.eyes) {
      eye.scale.y = Math.max(0.06, 1 - swim.blink);
    }
  };

  /** The little foil fish that follow it about */
  const school = (T: number, size: number) => {
    for (let i = 0; i < FISH; i++) {
      spot.set(
        swim.x - 5.4 - (i % 9) * 0.55 + Math.sin(T * 1.3 + i) * 0.16,
        swim.y - 0.9 + hash(i) * 2 + Math.sin(T * 2 + i * 2) * 0.08,
        DEPTH + (hash(i + 20) - 0.5) * 1.6
      );
      turn.set(0, Math.sin(T * 5 + i) * 0.4, 0);
      quat.setFromEuler(turn);
      thin.set(0.16, 0.07, 0.03).multiplyScalar(size * (0.7 + hash(i + 40)));
      sparks.put(spot, thin, SPRAY[i % SPRAY.length], quat);
    }
  };

  /** Wide to watch it come, up to the glass as it looks in, wide to see it go */
  const camera = (T: number) => {
    const fit = s.fit();
    if (T < NEAR) {
      k.aim(1, HOME_AZ + 0.1, 21, fit * 1.5, C.x - 0.5, C.y + 1.15, C.z);
    } else if (T < AWAY) {
      const size = Math.max(2.9, 1.5 / s.aspect());
      k.aim(2, -0.16, 15, size, WINDOW.x - 0.05, 1.52, 0.3);
    } else {
      k.aim(3, HOME_AZ + 0.32, 20, fit * 1.75, C.x + 1.5, C.y + 1.8, C.z);
    }
  };

  const step = (T: number, time: number, out: number) => {
    // Skipped: it folds itself away
    const size = 1 - easeInOutCubic(out);
    place(T, size);
    school(T, size);
    drawJet(sparks, T, spout, bump(T, BLOW, BLOW + 2.4) * size);
    for (const shock of shocks) {
      rings.draw(T, shock, s.camera, size);
    }
    // Its shadow crosses the room as it goes over
    const over = Math.max(0, 1 - ((swim.x - 1.6) / 6.5) ** 2);
    fx.light = 1 - 0.36 * over;
    fx.pace = 1.5;
    fx.shake =
      0.003 * ramp(T, 0, 2) * (1 - ramp(T, NEAR, NEAR + 0.4)) +
      0.012 * knock(T, BLOW, 0.7) +
      0.02 * knock(T, SLAP, 0.6);
    k.flash(0.35 * knock(T, SLAP, 0.3));
    k.paint(
      {
        alpha: ramp(T, 0, 1.2),
        ...SKY,
        streak: 0.4,
        speed: 0.22,
        dir: [-1, 0.06],
        inks: [INK.paper3, INK.cyan, INK.paper3, INK.cyan],
        stars: 0.3,
      },
      time
    );
    if (T > BLOW + 0.25) {
      k.confetti();
    }
    camera(T);
  };

  return {
    cues: CUES,
    start,
    step,
    end() {
      if (whale) {
        whale.whale.visible = false;
      }
      if (glass) {
        glass.whale.visible = false;
      }
      s.holdCurtains(null);
    },
  };
}
