"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { PrintButton } from "@/registry/jiaweing/print-button/print-button";
import { EmberShower } from "@/registry/jiaweing/room/ember-shower";
import { Bleed } from "./room-parts/bits";
import { Meteor, Ridge } from "./room-parts/scenes";

/* In the room the embers come down after it shoots a meteor out of the sky,
   so the preview has a meteor to shoot. It breaks up, the embers fall, and
   a new one drifts in. */

type Phase = "here" | "hit" | "away";

/** Milliseconds: the break-up, then the wait for the next one */
const BREAK = 220;
const NEXT = 2600;

const SKY =
  "linear-gradient(180deg, oklch(0.15 0.02 40) 0 50%, oklch(0.2 0.05 35) 50% 62%, oklch(0.3 0.1 35) 62% 72%, oklch(0.46 0.15 42) 72% 100%)";

/** A few fixed stars, as dots */
const STARS =
  "radial-gradient(1.5px 1.5px at 9% 14%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 24% 30%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 41% 11%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 55% 24%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 17% 42%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 36% 38%, #fff 50%, transparent 51%)";

export default function EmberShowerDemo() {
  const [phase, setPhase] = useState<Phase>("here");
  const [shots, setShots] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(
    () => () => {
      for (const timer of timers.current) {
        clearTimeout(timer);
      }
    },
    []
  );

  const shoot = () => {
    setShots((n) => n + 1);
    setPhase("hit");
    timers.current = [
      setTimeout(() => setPhase("away"), BREAK),
      setTimeout(() => setPhase("here"), NEXT),
    ];
  };

  return (
    <Bleed className="h-[26rem]" night style={{ background: SKY }}>
      <div
        aria-hidden
        className="absolute inset-0 opacity-60"
        style={{ backgroundImage: STARS }}
      />
      <Meteor
        className={cn(
          "absolute top-[7%] right-[10%] w-36 origin-[30%_75%] sm:w-48",
          phase === "here" &&
            "transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none",
          phase === "hit" &&
            "scale-150 opacity-0 transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none",
          phase === "away" && "translate-x-20 -translate-y-20 opacity-0"
        )}
      />
      <Ridge />
      {/* The flash as it is hit */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 bg-[oklch(0.9_0.14_90)] motion-reduce:hidden",
          phase === "hit"
            ? "opacity-40"
            : "opacity-0 transition-opacity duration-700"
        )}
      />
      <EmberShower count={56} trigger={shots} />
      <div className="absolute inset-x-0 bottom-6 flex justify-center">
        <PrintButton
          data-demo-fire
          disabled={phase !== "here"}
          onClick={shoot}
          tone="amber"
        >
          Shoot it down
        </PrintButton>
      </div>
    </Bleed>
  );
}
