"use client";

import type { CSSProperties } from "react";
import { ModelStage } from "./model-stage";
import { PROPS, type PropModel } from "./prop/models";

/* One thing out of the 3D room, on a stage of its own: the bed, a desk
   with everything on it, the wardrobe, a plush toy, the Christmas tree. It
   turns slowly, turns by hand with a drag, and answers a press the way it
   does in the room: drawers open, lights go off and on, toys hop. */

export type RoomPropModel = PropModel;

export interface RoomPropProps {
  /** Which thing of the room to show */
  model: RoomPropModel;
  /** Turns a second on its own. 0 holds it still. Default 0.35. */
  spin?: number;
  className?: string;
  style?: CSSProperties;
  /** Read out by screen readers. Default: what the thing is. */
  label?: string;
}

export function RoomProp({
  model,
  spin,
  className,
  style,
  label,
}: RoomPropProps) {
  const entry = PROPS[model];
  return (
    <ModelStage
      build={async (mats, box, still) => {
        const [make, { buildProp }] = await Promise.all([
          entry.load(),
          import("./prop/build"),
          // Whatever shows writing is drawn with the page's own typefaces
          document.fonts?.ready,
        ]);
        const family = getComputedStyle(box).fontFamily || "sans-serif";
        return buildProp(mats, make, {
          fonts: { display: family, body: family, hand: "cursive" },
          still,
          walls: "walls" in entry && entry.walls,
        });
      }}
      className={className}
      label={
        label ?? `${entry.label}. Drag to turn it, press it to set it off.`
      }
      modelKey={model}
      spin={spin}
      style={style}
    />
  );
}
