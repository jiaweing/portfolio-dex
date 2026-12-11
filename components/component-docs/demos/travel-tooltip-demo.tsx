"use client";

import {
  Flame,
  Flower2,
  Heart,
  type LucideIcon,
  PartyPopper,
  Rabbit,
  Snowflake,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  TravelTooltip,
  TravelTrigger,
  useTravelTooltip,
} from "@/registry/jiaweing/travel-tooltip/travel-tooltip";

// The site's seasonal effects: short and long names, so the bubble resizes
const EFFECTS: { label: string; Icon: LucideIcon; tint: string }[] = [
  { label: "New Year", Icon: PartyPopper, tint: "text-amber-500" },
  { label: "Lunar New Year", Icon: Flower2, tint: "text-pink-500" },
  { label: "Valentine's", Icon: Heart, tint: "text-rose-500" },
  { label: "Easter", Icon: Rabbit, tint: "text-emerald-500" },
  { label: "Halloween", Icon: Flame, tint: "text-orange-500" },
  { label: "Christmas", Icon: Snowflake, tint: "text-sky-500" },
];

export default function TravelTooltipDemo() {
  const tip = useTravelTooltip();
  const [picked, setPicked] = useState("Christmas");

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div className="flex items-center gap-1 rounded-full bg-background p-1.5 shadow-sm">
        {EFFECTS.map(({ label, Icon, tint }) => (
          <TravelTrigger
            handle={tip}
            key={label}
            label={label}
            render={
              <button
                aria-label={label}
                aria-pressed={picked === label}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  picked === label ? "bg-muted" : "hover:bg-muted/60"
                )}
                onClick={() => setPicked(label)}
                type="button"
              >
                <Icon
                  className={cn(
                    "size-4",
                    picked === label ? tint : "text-muted-foreground"
                  )}
                />
              </button>
            }
          />
        ))}
        <TravelTooltip handle={tip} />
      </div>
      <p className="max-w-xs text-muted-foreground text-sm">
        Move along the row, by pointer or with Tab. One tooltip follows and
        resizes to each name.
      </p>
    </div>
  );
}
