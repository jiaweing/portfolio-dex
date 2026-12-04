"use client";

import { type CSSProperties, type Ref, useImperativeHandle } from "react";
import type { EmberEffect } from "./layers/embers";
import { OVER } from "./stage/dom";
import { useEffectLayer, useTrigger } from "./stage/use-effect-layer";

/* The embers that come down over the 3D room after it shoots the meteor
   down, over whatever they are put in: glowing shards that fall from above
   the top edge, turning as they go, and burn out. It lies over its parent
   and takes no clicks, so give the parent a position. */

export interface EmberShowerHandle {
  /** Starts a shower */
  fire: () => void;
}

export interface EmberShowerProps {
  ref?: Ref<EmberShowerHandle>;
  /** Starts a shower each time this becomes a new value that is not
      false, nought or empty: a flag going true, or a count going up */
  trigger?: unknown;
  /** Embers a shower. Default 34. */
  count?: number;
  /** Their colours, as CSS. Default: the room's fire, from gold to red. */
  colors?: readonly string[];
  className?: string;
  style?: CSSProperties;
}

export function EmberShower({
  ref,
  trigger,
  count = 34,
  colors,
  className,
  style,
}: EmberShowerProps) {
  const { holder, run } = useEffectLayer<EmberEffect>({
    make: async (kit) => {
      const { createEmbers } = await import("./layers/embers");
      return createEmbers(kit, { count, colors });
    },
    layerKey: `${count} ${colors?.join(" ") ?? ""}`,
    unit: 60,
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
