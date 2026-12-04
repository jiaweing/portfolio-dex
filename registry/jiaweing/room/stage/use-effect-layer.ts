"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import { addCanvas, release } from "./dom";
import type { Effect, EffectKit, EffectStage } from "./effect-stage";
import { useReducedMotion } from "./use-reduced-motion";

/* The page side of every effect: a canvas over the box the effect plays
   on, three.js fetched only in the browser, nothing drawn while it is
   scrolled out of sight, and its WebGL context let go on unmount. */

export interface EffectLayerOptions<E extends Effect> {
  /** Makes the effect. Fetch its code inside with import(), so three.js
      stays out of the first load. */
  make: (kit: EffectKit) => Promise<E>;
  /** Changes when `make` would make something else: the layer rebuilds */
  layerKey: string;
  /** Pixels to a metre */
  unit: number;
  /** With motion turned off: nothing at all, or one frame that holds */
  whenStill: "nothing" | "frame";
}

export interface EffectLayer<E extends Effect> {
  /** Goes on the box the canvas is added to */
  holder: RefObject<HTMLDivElement | null>;
  /** Does something to the effect and sets it going: now, or as soon as it
      is ready. `time` is the effect's own clock. */
  run: (fn: (effect: E, time: number) => void) => void;
}

export function useEffectLayer<E extends Effect>(
  o: EffectLayerOptions<E>
): EffectLayer<E> {
  const holder = useRef<HTMLDivElement>(null);
  const stage = useRef<EffectStage<E> | null>(null);
  const waiting = useRef<((effect: E, time: number) => void)[]>([]);
  const still = useReducedMotion();
  const make = useRef(o.make);
  useEffect(() => {
    make.current = o.make;
  });
  const { layerKey, unit, whenStill } = o;
  const off = still === true && whenStill === "nothing";
  const resting = useRef(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the key says when `make` would make something else, so the layer is rebuilt then and not on every render
  useEffect(() => {
    const box = holder.current;
    resting.current = off;
    if (!box || still === null || off) {
      waiting.current = [];
      return;
    }
    const canvas = addCanvas(box);
    let live = true;
    let seen = true;
    let made: EffectStage<E> | null = null;
    import("./effect-stage")
      .then(({ createEffectStage }) =>
        createEffectStage<E>({
          canvas,
          still,
          unit,
          make: (kit) => make.current(kit),
        })
      )
      .then((ready) => {
        if (!live) {
          ready.dispose();
          release(canvas);
          return;
        }
        made = ready;
        stage.current = ready;
        for (const fn of waiting.current.splice(0)) {
          fn(ready.effect, ready.time());
        }
        ready.setAwake(seen);
      })
      .catch(() => {
        if (!live) {
          release(canvas);
        }
      });

    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      made?.setAwake(seen);
    });
    sight.observe(box);

    return () => {
      live = false;
      sight.disconnect();
      stage.current = null;
      if (made) {
        made.dispose();
        release(canvas);
      }
    };
  }, [still, off, layerKey, unit]);

  const run = useCallback<EffectLayer<E>["run"]>((fn) => {
    const ready = stage.current;
    if (ready) {
      fn(ready.effect, ready.time());
      ready.wake();
    } else if (!resting.current) {
      waiting.current.push(fn);
    }
  }, []);

  return { holder, run };
}

/** Sets something off when `trigger` becomes a new value that is not
    false, nought or empty: on the first render too, if it starts that way */
export function useTrigger(trigger: unknown, fire: () => void) {
  const go = useRef(fire);
  useEffect(() => {
    go.current = fire;
  });
  useEffect(() => {
    if (trigger) {
      go.current();
    }
  }, [trigger]);
}
