"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DragItem } from "@/registry/jiaweing/drag-item/drag-item";

// Photos of four landing pages, laid out like prints on a desk
const PRINTS = [
  {
    name: "titan.tf",
    year: "2015",
    src: "/content/projects/titan/site.webp",
    place: "top-[7%] left-[5%]",
    lean: "rotate-[-5deg]",
  },
  {
    name: "Update Night",
    year: "2025",
    src: "/content/projects/update-night/site.webp",
    place: "top-[9%] right-[6%]",
    lean: "rotate-[4deg]",
  },
  {
    name: "Orchard",
    year: "2026",
    src: "/content/projects/orchard/site.webp",
    place: "bottom-[8%] left-[12%]",
    lean: "rotate-[3deg]",
  },
  {
    name: "Ryu",
    year: "2026",
    src: "/content/projects/ryu/site.webp",
    place: "right-[9%] bottom-[7%]",
    lean: "rotate-[-3deg]",
  },
];

const MODES = [
  { label: "Stays where dropped", snapBack: false },
  { label: "Springs back", snapBack: true },
];

export default function DragItemDemo() {
  const desk = useRef<HTMLDivElement>(null);
  const [snapBack, setSnapBack] = useState(false);
  const [held, setHeld] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <div
        className="relative h-72 w-full overflow-hidden rounded-2xl bg-background shadow-sm sm:h-80"
        ref={desk}
      >
        {PRINTS.map((print) => (
          <DragItem
            bounds={desk}
            className={cn("absolute w-28 sm:w-40", print.place)}
            // A new key puts every print back when the mode changes
            key={`${print.name}-${snapBack ? "back" : "stay"}`}
            onDragChange={(dragging) => setHeld(dragging ? print.name : null)}
            snapBack={snapBack}
          >
            <figure
              className={cn(
                "rounded-xl bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_10px_24px_-8px_rgba(0,0,0,0.25)] dark:bg-zinc-900 dark:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.7)]",
                print.lean
              )}
            >
              {/* biome-ignore lint/performance/noImgElement: plain image for the demo */}
              <img
                alt={`${print.name} landing page`}
                className="aspect-[8/5] w-full rounded-lg object-cover object-top"
                draggable={false}
                height={500}
                src={print.src}
                width={800}
              />
              <figcaption className="flex items-baseline justify-between gap-2 px-1 pt-1.5 pb-0.5 text-xs">
                <span className="truncate font-medium">{print.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {print.year}
                </span>
              </figcaption>
            </figure>
          </DragItem>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-1 rounded-3xl bg-background p-1.5 shadow-sm">
        {MODES.map((mode) => (
          <button
            aria-pressed={snapBack === mode.snapBack}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              snapBack === mode.snapBack
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            key={mode.label}
            onClick={() => setSnapBack(mode.snapBack)}
            type="button"
          >
            {mode.label}
          </button>
        ))}
      </div>

      <p className="text-center text-muted-foreground text-sm">
        {held ? `Holding ${held}` : "Pick up a print and move it about."}
      </p>
    </div>
  );
}
