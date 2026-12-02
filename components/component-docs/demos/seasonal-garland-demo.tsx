"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  type Season,
  SeasonalGarland,
} from "@/registry/jiaweing/seasonal-garland/seasonal-garland";

const SEASONS: { value: Season; label: string }[] = [
  { value: "christmas", label: "Christmas" },
  { value: "halloween", label: "Halloween" },
  { value: "new-year", label: "New Year" },
  { value: "lunar-new-year", label: "Lunar New Year" },
  { value: "valentines", label: "Valentine's" },
  { value: "easter", label: "Easter" },
];

function Lines({ widths }: { widths: string[] }) {
  return (
    <div className="space-y-2">
      {widths.map((width) => (
        <div
          className="h-2.5 rounded-full bg-foreground/10"
          key={width}
          style={{ width }}
        />
      ))}
    </div>
  );
}

export default function SeasonalGarlandDemo() {
  const [season, setSeason] = useState<Season>("christmas");

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap justify-center gap-1.5">
        {SEASONS.map((item) => (
          <button
            aria-pressed={season === item.value}
            className={cn(
              "rounded-full px-3 py-1.5 font-medium text-xs transition-colors",
              season === item.value
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
            key={item.value}
            onClick={() => setSeason(item.value)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 pt-7 pb-12">
        <div className="relative rounded-2xl bg-muted px-5 pt-14 pb-5">
          <SeasonalGarland edge="top" season={season} />
          <p className="mb-3 font-medium text-muted-foreground text-xs">
            edge="top"
          </p>
          <Lines widths={["70%", "90%", "55%"]} />
        </div>

        <div className="relative rounded-2xl bg-muted px-5 pt-5 pb-10">
          <p className="mb-3 font-medium text-muted-foreground text-xs">
            edge="bottom"
          </p>
          <Lines widths={["85%", "60%"]} />
          <SeasonalGarland edge="bottom" season={season} />
        </div>
      </div>
    </div>
  );
}
