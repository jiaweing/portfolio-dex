import { MeshBasicMaterial, OctahedronGeometry, Vector3 } from "three";
import { drawEmberFall, EMBER_INKS } from "../scene/effects/embers";
import { createCloud } from "../scene/live-event/fx";
import type { Effect, EffectKit } from "../stage/effect-stage";
import { inksOf } from "../stage/inks";

/* The embers that come down over the room after it shoots the meteor
   down, over any box: glowing shards from above the top edge, turning and
   swaying as they fall, and going out near the end. */

export interface EmberOptions {
  /** Embers a shower */
  count: number;
  colors?: readonly string[];
}

export interface EmberEffect extends Effect {
  /** Starts a shower from above the top edge */
  fire: (time: number) => void;
}

/** Showers that can be coming down at once */
const SHOWERS = 3;
/** Seconds in when the embers start to go out, and when they are gone */
const FADE: [number, number] = [3.2, 4.6];

export function createEmbers(
  { scene, view }: EffectKit,
  o: EmberOptions
): EmberEffect {
  const inks = inksOf(o.colors, EMBER_INKS);
  const cloud = createCloud(
    new OctahedronGeometry(1, 0),
    new MeshBasicMaterial(),
    o.count * SHOWERS
  );
  scene.add(cloud.mesh);
  const centre = new Vector3();
  let showers: { at: number; seed: number }[] = [];
  let made = 0;

  return {
    fire(time) {
      showers = [
        ...showers.slice(1 - SHOWERS),
        { at: time, seed: made++ * 97 },
      ];
    },
    frame(time) {
      showers = showers.filter((s) => time - s.at < FADE[1]);
      const top = view.h + 0.4;
      cloud.begin();
      for (const shower of showers) {
        drawEmberFall(cloud, centre, time - shower.at, {
          n: o.count,
          wide: view.w * 1.1,
          deep: 2,
          top,
          // The slowest is just down past the bottom edge as it goes out
          speed: (top + 0.4) / (1.1 * FADE[1]),
          sway: 0.3,
          size: 0.14,
          fade: FADE,
          inks,
          seed: shower.seed,
        });
      }
      cloud.end();
      return showers.length > 0;
    },
  };
}
