"use client";

import {
  type CSSProperties,
  type Ref,
  useEffect,
  useImperativeHandle,
} from "react";
import type { DotEffect } from "./layers/dots";
import { OVER } from "./stage/dom";
import { useEffectLayer, useTrigger } from "./stage/use-effect-layer";

/* Words and numbers in lights, the way the 3D room puts the year up over
   its roof at New Year: every dot flies out to its place and hangs there
   twinkling, with the 2026 gradient running through it. It lies over its
   parent and takes no clicks, so give the parent a position. */

export interface DotLightsHandle {
  /** The lights fly out again from the middle */
  replay: () => void;
}

export interface DotLightsProps {
  ref?: Ref<DotLightsHandle>;
  /** What to write: digits, A to Z, spaces and common marks, five dots
      wide and seven tall. Anything else is left as a gap. */
  text: string;
  /** The lights fly out again each time this becomes a new value that is
      not false, nought or empty */
  trigger?: unknown;
  /** The most pixels from one dot to the next. The text is made smaller
      than this when it would not fit the box. Default 24. */
  dotSize?: number;
  /** Seconds the lights hang before they fall away. Left out, they stay
      up. */
  hold?: number;
  /** Their colours, as CSS, run through in turn. Default: the 2026
      gradient. */
  colors?: readonly string[];
  className?: string;
  style?: CSSProperties;
}

/** Pixels to a metre on this layer */
const UNIT = 100;

export function DotLights({
  ref,
  text,
  trigger,
  dotSize = 24,
  hold,
  colors,
  className,
  style,
}: DotLightsProps) {
  const { holder, run } = useEffectLayer<DotEffect>({
    make: async (kit) => {
      const { createDots } = await import("./layers/dots");
      return createDots(kit, { text, pitch: dotSize / UNIT, hold, colors });
    },
    layerKey: `${dotSize} ${hold ?? ""} ${colors?.join(" ") ?? ""}`,
    unit: UNIT,
    // The lights simply up, each in its place
    whenStill: "frame",
  });
  useEffect(() => {
    run((effect) => effect.setText(text));
  }, [run, text]);
  const replay = () => run((effect, time) => effect.replay(time));
  useImperativeHandle(ref, () => ({ replay }));
  useTrigger(trigger, replay);

  return (
    <div
      aria-label={text}
      className={className}
      ref={holder}
      role="img"
      style={{ ...OVER, ...style }}
    />
  );
}
