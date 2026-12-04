"use client";

import type { CSSProperties } from "react";
import type { FigureVariant } from "./figure/build";
import { ModelStage } from "./model-stage";
import type { Prop, Stance } from "./scene/figures/look";

/* A little vinyl figure from the 3D room, on a stage of its own: a soft
   chibi with a big glossy head, glasses and a wide smile. It turns slowly,
   turns by hand with a drag, and spins when pressed. */

export type VinylFigureVariant = FigureVariant;
export type VinylFigurePose = Stance;
export type VinylFigureHolding = Prop;

export interface VinylFigureProps {
  /** "classic" in a black tee, or "gold" on a plinth. Default "classic". */
  variant?: VinylFigureVariant;
  /** Standing, sitting with its legs out, or perched upright on an edge.
      Default "stand". */
  pose?: VinylFigurePose;
  /** What it has in its hands. Default "none" for classic, "wave" for gold. */
  holding?: VinylFigureHolding;
  /** Turns a second on its own. 0 holds it still. Default 0.35. */
  spin?: number;
  className?: string;
  style?: CSSProperties;
  /** Read out by screen readers */
  label?: string;
}

export function VinylFigure({
  variant = "classic",
  pose = "stand",
  holding,
  spin,
  className,
  style,
  label,
}: VinylFigureProps) {
  const hands = holding ?? (variant === "gold" ? "wave" : "none");
  return (
    <ModelStage
      build={async (mats) => {
        const { buildFigure } = await import("./figure/build");
        return buildFigure(mats, { variant, pose, holding: hands });
      }}
      className={className}
      label={
        label ??
        `A little ${variant === "gold" ? "gold " : ""}vinyl figure. Drag to turn it, press to spin it.`
      }
      modelKey={`${variant}-${pose}-${hands}`}
      spin={spin}
      style={style}
    />
  );
}
