"use client";

import { useState } from "react";
import { Snowfall } from "@/registry/jiaweing/room/snowfall";
import { Bleed, type ChipOption, Chips } from "./room-parts/bits";
import { DuskHills } from "./room-parts/scenes";

type Weather = "flurry" | "steady" | "blizzard";

const WEATHER: ChipOption<Weather>[] = [
  { value: "flurry", label: "Flurry" },
  { value: "steady", label: "Steady" },
  { value: "blizzard", label: "Blizzard" },
];
const FALL: Record<Weather, { density: number; speed: number }> = {
  flurry: { density: 0.5, speed: 0.7 },
  steady: { density: 1.5, speed: 1 },
  blizzard: { density: 3.4, speed: 2.2 },
};

/** The sky at dusk, in flat bands like a print */
const SKY =
  "linear-gradient(180deg, oklch(0.21 0.07 272) 0 16%, oklch(0.26 0.09 285) 16% 29%, oklch(0.34 0.12 305) 29% 40%, oklch(0.5 0.15 335) 40% 49%, oklch(0.68 0.14 20) 49% 100%)";

export default function SnowfallDemo() {
  const [weather, setWeather] = useState<Weather>("steady");

  return (
    <Bleed className="h-[26rem]" night style={{ background: SKY }}>
      <div
        aria-hidden
        className="absolute top-[9%] right-[13%] size-14 rounded-full bg-[oklch(0.96_0.05_95)] sm:size-16"
      >
        <div className="absolute top-[18%] left-[22%] size-[26%] rounded-full bg-[oklch(0.9_0.06_90)]" />
        <div className="absolute top-[56%] left-[54%] size-[18%] rounded-full bg-[oklch(0.9_0.06_90)]" />
      </div>
      <DuskHills />
      <Snowfall {...FALL[weather]} />
      <Chips
        className="absolute top-4 left-4"
        label="How hard it snows"
        onChange={setWeather}
        options={WEATHER}
        value={weather}
      />
    </Bleed>
  );
}
