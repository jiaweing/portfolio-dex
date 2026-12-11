"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { PageFrame } from "@/registry/jiaweing/page-frame/page-frame";

// The two colour sets the site's year in review pages use
const PALETTES = [
  {
    label: "2025",
    colors: [
      "rgb(59, 130, 246)",
      "rgb(168, 85, 247)",
      "rgb(239, 68, 68)",
      "rgb(249, 115, 22)",
    ],
  },
  {
    label: "2026",
    colors: [
      "oklch(0.831 0.139 72)",
      "oklch(0.699 0.226 351.9)",
      "oklch(0.674 0.289 320.6)",
      "oklch(0.649 0.189 276)",
      "oklch(0.878 0.138 202.9)",
      "oklch(0.896 0.184 152.9)",
      "oklch(0.938 0.2 122.8)",
    ],
  },
];

const PILL = "rounded-full px-3 py-1.5 font-medium text-xs transition-colors";
const PILL_ON = "bg-foreground text-background";
const PILL_OFF = "bg-muted text-muted-foreground hover:text-foreground";

export default function PageFrameDemo() {
  const [show, setShow] = useState(true);
  const [palette, setPalette] = useState(0);

  return (
    <div className="relative flex min-h-[320px] w-full flex-col items-center justify-center gap-5 px-8 py-12 text-center">
      <div>
        <p className="font-semibold text-lg">Wrapped</p>
        <p className="mt-1 max-w-xs text-pretty text-muted-foreground text-sm">
          This frame glows round the whole page while a year in review plays.
          Here it is held inside the preview.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {PALETTES.map((item, index) => (
          <button
            aria-pressed={palette === index}
            className={cn(PILL, palette === index ? PILL_ON : PILL_OFF)}
            key={item.label}
            onClick={() => setPalette(index)}
            type="button"
          >
            {item.label} colours
          </button>
        ))}
        <button
          aria-pressed={show}
          className={cn(PILL, show ? PILL_ON : PILL_OFF)}
          onClick={() => setShow((value) => !value)}
          type="button"
        >
          {show ? "Frame on" : "Frame off"}
        </button>
      </div>

      <PageFrame
        colors={PALETTES[palette]?.colors}
        contained
        radius={16}
        show={show}
      />
    </div>
  );
}
