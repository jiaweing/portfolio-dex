"use client";

import { useState } from "react";
import {
  VinylFigure,
  type VinylFigureHolding,
  type VinylFigurePose,
  type VinylFigureVariant,
} from "@/registry/jiaweing/room/vinyl-figure";
import { type ChipOption, Chips, Disc, Field } from "./room-parts/bits";

const VARIANTS: ChipOption<VinylFigureVariant>[] = [
  { value: "classic", label: "Classic" },
  { value: "gold", label: "Gold" },
];

const POSES: ChipOption<VinylFigurePose>[] = [
  { value: "stand", label: "Stand" },
  { value: "sit", label: "Sit" },
  { value: "perch", label: "Perch" },
];

const HOLDING: ChipOption<VinylFigureHolding>[] = [
  { value: "none", label: "Nothing" },
  { value: "cup", label: "Cup" },
  { value: "laptop", label: "Laptop" },
  { value: "wave", label: "Wave" },
  { value: "light", label: "Light" },
  { value: "pad", label: "Pad" },
];

/** The spot ink behind each variant */
const BACK: Record<VinylFigureVariant, string> = {
  classic: "oklch(0.878 0.138 202.9)",
  gold: "oklch(0.649 0.189 276)",
};

export default function VinylFigureDemo() {
  const [variant, setVariant] = useState<VinylFigureVariant>("classic");
  const [pose, setPose] = useState<VinylFigurePose>("stand");
  const [holding, setHolding] = useState<VinylFigureHolding>("cup");

  return (
    <div className="grid w-full items-center gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="relative mx-auto h-72 w-full max-w-xs sm:h-80">
        <Disc color={BACK[variant]} />
        <VinylFigure holding={holding} pose={pose} variant={variant} />
      </div>

      <div className="space-y-5">
        <Field title="Variant">
          <Chips
            label="Variant"
            onChange={setVariant}
            options={VARIANTS}
            value={variant}
          />
        </Field>
        <Field title="Pose">
          <Chips label="Pose" onChange={setPose} options={POSES} value={pose} />
        </Field>
        <Field title="Holding">
          <Chips
            label="Holding"
            onChange={setHolding}
            options={HOLDING}
            value={holding}
          />
        </Field>
        <p className="text-muted-foreground text-sm">
          Drag to turn it. Press it and it spins.
        </p>
      </div>
    </div>
  );
}
