"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { Rise } from "@/registry/jiaweing/rise/rise";

// Ventures from this site, oldest first
const VENTURES = [
  {
    name: "titan.tf",
    year: "2015",
    about: "Team Fortress 2 servers, a player economy and the community.",
  },
  {
    name: "supply.tf",
    year: "2025",
    about: "Limited streetwear on chasing your dreams.",
  },
  {
    name: "Update Night",
    year: "2025",
    about: "The social network for builders.",
  },
  {
    name: "Ryu",
    year: "2026",
    about: "Message AI agents from your chat apps, with any model.",
  },
  {
    name: "Orchard",
    year: "2026",
    about: "Magic Keyboard, Trackpad and Mouse support for Windows.",
  },
  {
    name: "Renown",
    year: "2026",
    about: "Co-op Mann vs. Machine for Team Fortress 2.",
  },
  {
    name: "Alchemy",
    year: "2026",
    about: "Programmable game server infrastructure.",
  },
  {
    name: "Megacharged",
    year: "2026",
    about: "The unofficial mo.co field guide.",
  },
];

export default function RiseDemo() {
  const box = useRef<HTMLDivElement>(null);
  // A new key starts every row from below again
  const [round, setRound] = useState(0);

  const replay = () => {
    box.current?.scrollTo({ top: 0 });
    setRound((n) => n + 1);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          Scroll the list. Each row rises once.
        </p>
        <button
          className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1 text-sm shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          onClick={replay}
          type="button"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Replay
        </button>
      </div>

      <div
        className="h-72 overflow-y-auto overscroll-contain rounded-2xl bg-background p-3 shadow-sm"
        ref={box}
      >
        <ul className="grid gap-2" key={round}>
          {VENTURES.map((venture, index) => (
            <Rise
              as="li"
              className="rounded-xl bg-muted/60 px-4 py-3"
              // The first rows share the screen, so they come in one by one
              delay={index < 3 ? index * 90 : 0}
              key={venture.name}
            >
              <p className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{venture.name}</span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {venture.year}
                </span>
              </p>
              <p className="mt-0.5 text-muted-foreground text-sm leading-snug">
                {venture.about}
              </p>
            </Rise>
          ))}
        </ul>
      </div>
    </div>
  );
}
