"use client";

import { useState } from "react";
import { PROPS } from "@/registry/jiaweing/room/prop/models";
import {
  RoomProp,
  type RoomPropModel,
} from "@/registry/jiaweing/room/room-prop";
import { type ChipOption, Chips, Disc } from "./room-parts/bits";

type Shelf = "furniture" | "gear" | "plush" | "festive";

const SHELVES: ChipOption<Shelf>[] = [
  { value: "furniture", label: "Furniture" },
  { value: "gear", label: "Gear" },
  { value: "plush", label: "Plush toys" },
  { value: "festive", label: "Festive" },
];

/** Every model, by shelf, with the name on its chip and the ink behind it */
const ON: Record<
  Shelf,
  { color: string; models: ChipOption<RoomPropModel>[] }
> = {
  furniture: {
    color: "oklch(0.878 0.138 202.9)",
    models: [
      { value: "bed", label: "Bed" },
      { value: "main-desk", label: "Main desk" },
      { value: "second-desk", label: "Second desk" },
      { value: "chair", label: "Chair" },
      { value: "drawers", label: "Drawers" },
      { value: "bedside", label: "Bedside" },
      { value: "wardrobe", label: "Wardrobe" },
      { value: "shelves", label: "Shelves" },
      { value: "floor-light", label: "Floor light" },
    ],
  },
  gear: {
    color: "oklch(0.649 0.189 276)",
    models: [
      { value: "pc", label: "PC" },
      { value: "phone", label: "Phone" },
      { value: "mouse", label: "Mouse" },
      { value: "headphones", label: "Headphones" },
      { value: "crate", label: "Crate" },
    ],
  },
  plush: {
    color: "oklch(0.938 0.2 122.8)",
    models: [
      { value: "dozy", label: "Dozy" },
      { value: "elephant", label: "Elephant" },
      { value: "rabbit", label: "Rabbit" },
      { value: "red-panda", label: "Red panda" },
      { value: "nibble", label: "Nibble" },
      { value: "flowers", label: "Flowers" },
    ],
  },
  festive: {
    color: "oklch(0.699 0.226 351.9)",
    models: [
      { value: "tree", label: "Tree" },
      { value: "snowman", label: "Snowman" },
      { value: "wreath", label: "Wreath" },
      { value: "fairy-lights", label: "Fairy lights" },
      { value: "santa-hat", label: "Santa hat" },
    ],
  },
};

export default function RoomPropDemo() {
  const [shelf, setShelf] = useState<Shelf>("furniture");
  const [model, setModel] = useState<RoomPropModel>("bed");
  const { color, models } = ON[shelf];

  return (
    <div className="grid w-full items-center gap-8 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative mx-auto h-72 w-full max-w-sm sm:h-[22rem]">
        <Disc color={color} />
        <RoomProp model={model} />
      </div>

      <div className="space-y-5">
        <Chips
          label="Shelf"
          onChange={(next) => {
            setShelf(next);
            setModel(ON[next].models[0].value);
          }}
          options={SHELVES}
          value={shelf}
        />
        <div className="rounded-2xl bg-foreground/5 p-3">
          <Chips
            label="Model"
            onChange={setModel}
            options={models}
            value={model}
          />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-sm">{PROPS[model].label}</p>
          <p className="text-muted-foreground text-sm">
            Drag to turn it. Press it to set it off, the way it does in the
            room.
          </p>
        </div>
      </div>
    </div>
  );
}
