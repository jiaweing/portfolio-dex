"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { SpringNumber } from "@/registry/jiaweing/spring-number/spring-number";

// Figures from the home page of this site, all in thousands
const TITAN = {
  name: "titan.tf",
  value: 470,
  label: "unique players on titan.tf",
};

const STATS = [
  TITAN,
  { name: "Unsplash", value: 460, label: "photo views on Unsplash" },
  { name: "Threads", value: 837, label: "Threads views, past 90 days" },
  { name: "YouTube", value: 100, label: "YouTube views across channels" },
  { name: "Instagram", value: 15, label: "Instagram views, past 90 days" },
];

// The widest figure of the lot, so the number never changes width
const WIDEST = 837;

export default function SpringNumberDemo() {
  const [stat, setStat] = useState(TITAN);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
      <div>
        <SpringNumber
          className="justify-items-center font-semibold text-6xl tracking-tight sm:text-7xl"
          reserve={WIDEST}
          suffix="k"
          value={stat.value}
        />
        <p className="mt-2 text-muted-foreground text-sm">{stat.label}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-1 rounded-3xl bg-background p-1.5 shadow-sm">
        {STATS.map((item) => (
          <button
            aria-pressed={stat.name === item.name}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              stat.name === item.name
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            key={item.name}
            onClick={() => setStat(item)}
            type="button"
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
