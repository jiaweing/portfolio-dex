"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import {
  SectionTrail,
  type SectionTrailStop,
} from "@/registry/jiaweing/section-trail/section-trail";

// The chapters of this site's 2026 Wrapped page, each with the fill its
// panel takes here
const CHAPTERS: (SectionTrailStop & { tint: string })[] = [
  {
    id: "trail-demo-queue",
    kicker: "Chapter 1",
    label: "Matchmaking failed",
    tint: "bg-[#D2FF50]/25",
  },
  {
    id: "trail-demo-founder",
    kicker: "Chapter 2",
    label: "New class: Founder",
    tint: "bg-[#FFB857]/25",
  },
  {
    id: "trail-demo-grind",
    kicker: "Chapter 3",
    label: "The grind",
    tint: "bg-[#FF50AD]/20",
  },
  {
    id: "trail-demo-drops",
    kicker: "Chapter 4",
    label: "Item drops",
    tint: "bg-[#D2FF50]/25",
  },
  {
    id: "trail-demo-broadcast",
    kicker: "Chapter 5",
    label: "Now live",
    tint: "bg-[#FFB857]/25",
  },
  {
    id: "trail-demo-sequel",
    kicker: "Chapter 6",
    label: "The sequel",
    tint: "bg-[#FF50AD]/20",
  },
];

export default function SectionTrailDemo() {
  const box = useRef<HTMLDivElement>(null);

  return (
    // The trail sits on the edge of this wrapper, over the scroll box
    <div className="relative w-full max-w-lg">
      <div
        className="h-80 overflow-y-auto overscroll-contain rounded-2xl bg-background shadow-sm"
        ref={box}
      >
        <div className="flex h-48 flex-col justify-center gap-1 px-6 pl-14">
          <p className="font-semibold text-2xl tracking-tight">Wrapped 2026</p>
          <p className="text-muted-foreground text-sm">
            Scroll down. The trail slides in at the first chapter.
          </p>
        </div>
        <div className="grid gap-2 px-2 pb-2">
          {CHAPTERS.map((chapter) => (
            <section
              aria-labelledby={`${chapter.id}-title`}
              className={cn(
                "flex min-h-60 flex-col rounded-xl p-5 pl-12",
                chapter.tint
              )}
              id={chapter.id}
              key={chapter.id}
            >
              <p className="font-medium text-muted-foreground text-sm">
                {chapter.kicker}
              </p>
              <h3
                className="font-semibold text-2xl tracking-tight"
                id={`${chapter.id}-title`}
              >
                {chapter.label}
              </h3>
            </section>
          ))}
        </div>
      </div>

      <SectionTrail
        className="[--trail-accent:#FF50AD]"
        container={box}
        label="Chapters"
        stops={CHAPTERS}
      />
    </div>
  );
}
