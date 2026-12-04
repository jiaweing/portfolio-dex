"use client";

import { type CSSProperties, type Ref, useImperativeHandle } from "react";
import type { ConfettiEffect } from "./layers/confetti";
import { OVER } from "./stage/dom";
import { useEffectLayer, useTrigger } from "./stage/use-effect-layer";

/* The confetti from the 3D room, over whatever it is put in: scraps of
   paper that fall from above the top edge, spinning and swaying. It lies
   over its parent and takes no clicks, so give the parent a position. */

export interface ConfettiHandle {
  /** Throws a handful */
  fire: () => void;
}

export interface ConfettiProps {
  ref?: Ref<ConfettiHandle>;
  /** Throws a handful each time this becomes a new value that is not
      false, nought or empty: a flag going true, or a count going up */
  trigger?: unknown;
  /** Scraps a throw. Default 110. */
  count?: number;
  /** Their colours, as CSS. Default: the seven inks of the room. */
  colors?: readonly string[];
  className?: string;
  style?: CSSProperties;
}

export function Confetti({
  ref,
  trigger,
  count = 110,
  colors,
  className,
  style,
}: ConfettiProps) {
  const { holder, run } = useEffectLayer<ConfettiEffect>({
    make: async (kit) => {
      const { createConfetti } = await import("./layers/confetti");
      return createConfetti(kit, { count, colors });
    },
    layerKey: `${count} ${colors?.join(" ") ?? ""}`,
    unit: 120,
    whenStill: "nothing",
  });
  const fire = () => run((effect, time) => effect.fire(time));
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
