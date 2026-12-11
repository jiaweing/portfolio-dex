"use client";

import {
  Flame,
  Flower2,
  Heart,
  PartyPopper,
  Rabbit,
  Snowflake,
} from "lucide-react";
import { useState } from "react";
import {
  type EffectOption,
  EffectPicker,
} from "@/registry/jiaweing/effect-picker/effect-picker";
import {
  type Season,
  SeasonalGarland,
} from "@/registry/jiaweing/seasonal-garland/seasonal-garland";

// The six seasonal effects of this site, in the order of the year
const EFFECTS: EffectOption<Season>[] = [
  { value: "new-year", label: "New Year", icon: <PartyPopper /> },
  { value: "lunar-new-year", label: "Lunar New Year", icon: <Flower2 /> },
  { value: "valentines", label: "Valentine's", icon: <Heart /> },
  { value: "easter", label: "Easter", icon: <Rabbit /> },
  { value: "halloween", label: "Halloween", icon: <Flame /> },
  { value: "christmas", label: "Christmas", icon: <Snowflake /> },
];

export default function EffectPickerDemo() {
  const [season, setSeason] = useState<Season | null>("christmas");
  const active = EFFECTS.find((effect) => effect.value === season);

  return (
    <div className="w-full max-w-sm py-6">
      <div className="relative rounded-2xl bg-background px-5 pt-14 pb-3">
        {season ? <SeasonalGarland edge="top" season={season} /> : null}

        <p aria-live="polite" className="font-semibold text-xl">
          {active ? active.label : "No effect"}
        </p>
        <p className="mt-1 text-muted-foreground text-sm leading-relaxed">
          Press the small icon in the corner, then pick a season to dress the
          card. The cross takes it off again.
        </p>

        {/* The picker sits at the far end of a footer row, as on this site,
            so its options have room to slide out to the left */}
        <div className="mt-6 flex h-8 items-center justify-end">
          <EffectPicker
            label="Seasonal effects"
            onValueChange={setSeason}
            options={EFFECTS}
            value={season}
          />
        </div>
      </div>
    </div>
  );
}
