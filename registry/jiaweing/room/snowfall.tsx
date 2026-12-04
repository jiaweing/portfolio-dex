"use client";

import { type CSSProperties, useEffect } from "react";
import type { SnowEffect } from "./layers/snow";
import { OVER } from "./stage/dom";
import { useEffectLayer } from "./stage/use-effect-layer";

/* The snow that falls outside the window of the 3D room in December, over
   whatever it is put in. It falls for as long as it is on the page, lies
   over its parent and takes no clicks, so give the parent a position. */

export interface SnowfallProps {
  /** How thick it falls: 1 is a flake for every 100 by 100 pixels.
      Default 1. */
  density?: number;
  /** How fast it falls: 1 is a gentle fall. Default 1. */
  speed?: number;
  /** The colours of the flakes, as CSS. Default: the paper white of the
      room, which needs something darker behind it. */
  colors?: readonly string[];
  className?: string;
  style?: CSSProperties;
}

export function Snowfall({
  density = 1,
  speed = 1,
  colors,
  className,
  style,
}: SnowfallProps) {
  const { holder, run } = useEffectLayer<SnowEffect>({
    make: async (kit) => {
      const { createSnow } = await import("./layers/snow");
      return createSnow(kit, { density, speed, colors });
    },
    layerKey: `${density} ${colors?.join(" ") ?? ""}`,
    unit: 100,
    // Flakes hung in the air, not falling
    whenStill: "frame",
  });
  useEffect(() => {
    run((effect) => effect.setSpeed(speed));
  }, [run, speed]);

  return (
    <div
      aria-hidden
      className={className}
      ref={holder}
      style={{ ...OVER, ...style }}
    />
  );
}
