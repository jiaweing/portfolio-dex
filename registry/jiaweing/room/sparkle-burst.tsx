"use client";

import { type CSSProperties, type Ref, useImperativeHandle } from "react";
import type { SparkleEffect } from "./layers/sparkles";
import { OVER } from "./stage/dom";
import { useEffectLayer, useTrigger } from "./stage/use-effect-layer";

/* The burst of sparks the 3D room throws when one of its figures is
   found: a ring of little gems in the 2026 gradient, thrown out and up. It
   lies over its parent and takes no clicks, so give the parent a
   position. */

/** A spot on the box: x across and y down, each 0 to 1 */
export interface SparkleSpot {
  x: number;
  y: number;
}

export interface SparkleBurstHandle {
  /** A burst at a spot, or where `at` says when left out */
  fire: (at?: SparkleSpot) => void;
}

export interface SparkleBurstProps {
  ref?: Ref<SparkleBurstHandle>;
  /** Bursts each time this becomes a new value that is not false, nought
      or empty: a flag going true, or a count going up */
  trigger?: unknown;
  /** Where a burst goes off. Default: the middle. */
  at?: SparkleSpot;
  /** Gems a burst. Default 16. */
  count?: number;
  /** How big a burst is: 1 is about 200 pixels across. Default 1. */
  size?: number;
  /** Their colours, as CSS. Default: the 2026 gradient, sliding. */
  colors?: readonly string[];
  className?: string;
  style?: CSSProperties;
}

const MIDDLE: SparkleSpot = { x: 0.5, y: 0.5 };

export function SparkleBurst({
  ref,
  trigger,
  at = MIDDLE,
  count = 16,
  size = 1,
  colors,
  className,
  style,
}: SparkleBurstProps) {
  const { holder, run } = useEffectLayer<SparkleEffect>({
    make: async (kit) => {
      const { createSparkles } = await import("./layers/sparkles");
      return createSparkles(kit, { count, size, colors });
    },
    layerKey: `${count} ${size} ${colors?.join(" ") ?? ""}`,
    unit: 120,
    whenStill: "nothing",
  });
  const fire = (spot: SparkleSpot = at) =>
    run((effect, time) => effect.fire(time, spot.x, spot.y));
  useImperativeHandle(ref, () => ({ fire }));
  useTrigger(trigger, fire);

  return (
    <div
      aria-hidden
      className={className}
      ref={holder}
      style={{ ...OVER, ...style }}
    />
  );
}
