"use client";

import { useState } from "react";
import { ModelStage } from "@/registry/jiaweing/room/model-stage";
import { css, LCH } from "@/registry/jiaweing/room/scene/palette";
import { type ChipOption, Chips, Disc, Field } from "./room-parts/bits";
import type { BuildName } from "./room-parts/builds";

const NAMES: ChipOption<BuildName>[] = [
  { value: "rocket", label: "Rocket" },
  { value: "cake", label: "Cake" },
  { value: "robot", label: "Robot" },
];

/** What screen readers say, and how many shapes went into each */
const ABOUT: Record<BuildName, { label: string; shapes: number }> = {
  rocket: {
    label: "A toy rocket with three fins and a round window",
    shapes: 10,
  },
  cake: {
    label: "A two-tier cake with icing, cherries and one candle",
    shapes: 15,
  },
  robot: { label: "A square robot with lit eyes and an aerial", shapes: 14 },
};

const INKS = [
  "amber",
  "pink",
  "magenta",
  "indigo",
  "cyan",
  "green",
  "lime",
] as const;

export default function RoomKitDemo() {
  const [name, setName] = useState<BuildName>("rocket");

  return (
    <div className="grid w-full items-center gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="relative mx-auto h-72 w-full max-w-xs sm:h-80">
        <Disc color="oklch(0.938 0.2 122.8)" />
        <ModelStage
          build={async (mats) => {
            // The builds use three.js, so they load with it and not before
            const { build } = await import("./room-parts/builds");
            return build(name, mats);
          }}
          label={`${ABOUT[name].label}, made with the room kit`}
          modelKey={name}
        />
      </div>

      <div className="space-y-5">
        <Field title="Made with the kit">
          <Chips
            label="Model"
            onChange={setName}
            options={NAMES}
            value={name}
          />
        </Field>
        <p className="text-muted-foreground text-sm">
          {ABOUT[name].shapes} soft shapes, welded into one mesh. Drag to turn
          it.
        </p>
        <Field title="The seven inks">
          <ul className="flex flex-wrap gap-x-3 gap-y-2">
            {INKS.map((ink) => (
              <li className="flex items-center gap-1.5 text-xs" key={ink}>
                <span
                  aria-hidden
                  className="size-5 rounded-full"
                  style={{ background: css(LCH[ink]) }}
                />
                <span className="font-medium capitalize">{ink}</span>
              </li>
            ))}
          </ul>
        </Field>
      </div>
    </div>
  );
}
