"use client";

import { useState } from "react";
import { PrintButton } from "@/registry/jiaweing/print-button/print-button";
import { DotLights } from "@/registry/jiaweing/room/dot-lights";
import { Bleed } from "./room-parts/bits";
import { Rooftops } from "./room-parts/scenes";

const WORDS = ["2027", "HELLO", "GG WP"];
/** What the lights can spell: anything else would be left as a gap */
const NOT_SPELT = /[^A-Z0-9 !?.,:+\-#&']/g;

export default function DotLightsDemo() {
  const [text, setText] = useState("2027");
  const [replays, setReplays] = useState(0);

  return (
    <Bleed
      className="flex flex-col"
      night
      style={{
        background:
          "linear-gradient(180deg, oklch(0.19 0.08 290) 0 44%, oklch(0.24 0.11 300) 44% 62%, oklch(0.31 0.14 315) 62% 100%)",
      }}
    >
      <div className="relative h-52 sm:h-60">
        <DotLights text={text || " "} trigger={replays} />
      </div>
      <Rooftops className="block h-20 w-full sm:h-24" />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 bg-[oklch(0.15_0.05_295)] px-4 pt-2 pb-5 sm:px-6">
        <input
          aria-label="What the lights spell"
          autoCapitalize="characters"
          autoComplete="off"
          className="h-10 w-36 rounded-full bg-foreground/10 px-4 font-bold text-base text-foreground uppercase tracking-[0.12em] outline-none placeholder:text-foreground/40 focus-visible:bg-foreground/15 focus-visible:ring-2 focus-visible:ring-[oklch(0.878_0.138_202.9)]"
          maxLength={8}
          onChange={(e) =>
            setText(e.target.value.toUpperCase().replace(NOT_SPELT, ""))
          }
          placeholder="Type"
          spellCheck={false}
          value={text}
        />
        <div className="flex flex-wrap gap-1.5">
          {WORDS.map((word) => (
            <button
              aria-pressed={word === text}
              className={
                word === text
                  ? "min-h-8 cursor-pointer rounded-full bg-foreground px-3 py-1.5 font-semibold text-background text-xs leading-none"
                  : "min-h-8 cursor-pointer rounded-full bg-foreground/10 px-3 py-1.5 font-semibold text-foreground/75 text-xs leading-none transition-colors hover:bg-foreground/20 hover:text-foreground"
              }
              key={word}
              onClick={() => setText(word)}
              type="button"
            >
              {word}
            </button>
          ))}
        </div>
        <PrintButton
          className="ml-auto"
          data-demo-fire
          onClick={() => setReplays((n) => n + 1)}
          size="sm"
          tone="cyan"
        >
          Fly in again
        </PrintButton>
      </div>
    </Bleed>
  );
}
