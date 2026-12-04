import { MeshBasicMaterial, OctahedronGeometry, Vector3 } from "three";
import { dotLight, dotsOf } from "../scene/effects/dots";
import { foilAt } from "../scene/kit";
import { createCloud } from "../scene/live-event/fx";
import type { Effect, EffectKit } from "../stage/effect-stage";
import { inksOf } from "../stage/inks";

/* Words and numbers in lights, the way the room puts the year up over its
   roof at New Year: every dot flies out from the middle to its place,
   hangs there twinkling as the gradient runs through it, and falls when
   its time is up. */

export interface DotOptions {
  text: string;
  /** The most there is between two dots, in metres: less when the text
      would not fit the box */
  pitch: number;
  /** Seconds the lights hang before they fall. Left out, they stay up. */
  hold?: number;
  colors?: readonly string[];
}

export interface DotEffect extends Effect {
  /** Changes what is written, at once, like a scoreboard */
  setText: (text: string) => void;
  /** The lights fly out again from the middle */
  replay: (time: number) => void;
}

/** The most dots it can light: about forty signs */
const MOST = 1600;
/** Seconds a dot takes to fall away */
const FALLS = 1.6;
const FOREVER = 1e9;
/** The 2026 gradient, a step at a time */
const FOIL = Array.from({ length: 24 }, (_, i) => foilAt(i / 24));

export function createDots(
  { scene, view, still }: EffectKit,
  o: DotOptions
): DotEffect {
  const inks = inksOf(o.colors, FOIL);
  const cloud = createCloud(
    new OctahedronGeometry(1, 0),
    new MeshBasicMaterial(),
    MOST
  );
  scene.add(cloud.mesh);
  const off = o.hold ?? FOREVER;
  const spot = new Vector3();
  let sign = dotsOf(o.text);
  let began = 0;

  return {
    setText(text) {
      sign = dotsOf(text);
    },
    replay(time) {
      began = time;
    },
    frame(time) {
      // With motion off the lights are simply up, each in its place
      const T = still ? 2 : time - began;
      const d = Math.min(
        o.pitch,
        (0.92 * view.w) / Math.max(1, sign.wide),
        (0.8 * view.h) / 7
      );
      cloud.begin();
      sign.dots.forEach((dot, i) => {
        const lit = dotLight(dot, i, T, off, d);
        spot.set(
          dot.x * d * lit.out,
          view.h / 2 + dot.y * d * lit.out - 3.5 * lit.fall * lit.fall,
          0
        );
        cloud.put(
          spot,
          lit.size * Math.min(1, lit.out + 0.3),
          inks[lit.step % inks.length]
        );
      });
      cloud.end();
      return T < off + FALLS;
    },
  };
}
