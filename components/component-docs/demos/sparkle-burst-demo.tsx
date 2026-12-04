"use client";

import {
  Crown,
  Gem,
  Heart,
  type LucideIcon,
  Moon,
  Star,
  Zap,
} from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { PrintButton } from "@/registry/jiaweing/print-button/print-button";
import {
  SparkleBurst,
  type SparkleBurstHandle,
} from "@/registry/jiaweing/room/sparkle-burst";

/* The room throws these sparks when one of its hidden figures is found, so
   the preview is a small finding game: six covered tiles, each with
   something under it. */

type Tone = "pink" | "lime" | "cyan" | "amber";

const TILES: { id: string; icon: LucideIcon; tone: Tone; place: string }[] = [
  { id: "star", icon: Star, tone: "pink", place: "left-[8%] top-[14%]" },
  { id: "gem", icon: Gem, tone: "cyan", place: "left-[42%] top-[8%]" },
  { id: "zap", icon: Zap, tone: "lime", place: "right-[9%] top-[20%]" },
  { id: "heart", icon: Heart, tone: "amber", place: "left-[20%] bottom-[22%]" },
  { id: "moon", icon: Moon, tone: "pink", place: "left-[54%] bottom-[30%]" },
  { id: "crown", icon: Crown, tone: "cyan", place: "right-[14%] bottom-[14%]" },
];

export default function SparkleBurstDemo() {
  const burst = useRef<SparkleBurstHandle>(null);
  const pad = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<string[]>([]);
  const all = found.length === TILES.length;

  /** A burst where the pointer or the pressed tile is */
  const fireAt = (x: number, y: number) => {
    const box = pad.current?.getBoundingClientRect();
    if (box) {
      burst.current?.fire({
        x: (x - box.left) / box.width,
        y: (y - box.top) / box.height,
      });
    }
  };
  const fireOn = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    fireAt(r.left + r.width / 2, r.top + r.height / 2);
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="font-semibold text-sm tabular-nums">
          {all ? "All six found" : `${found.length} of ${TILES.length} found`}
        </p>
        <button
          className={cn(
            "min-h-8 cursor-pointer rounded-full bg-foreground/10 px-3 py-1.5 font-semibold text-xs leading-none transition-[opacity,background-color] hover:bg-foreground/20",
            found.length === 0 && "pointer-events-none opacity-0"
          )}
          onClick={() => setFound([])}
          tabIndex={found.length === 0 ? -1 : 0}
          type="button"
        >
          Hide them again
        </button>
      </div>

      <div
        className="relative h-80 w-full overflow-hidden rounded-2xl bg-background"
        ref={pad}
      >
        <div
          aria-hidden
          className="absolute inset-0 text-foreground/[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 1.5px, transparent 2px)",
            backgroundSize: "18px 18px",
          }}
        />
        {/* The whole pad sparks too, wherever it is pressed */}
        <button
          aria-label="Throw sparks here"
          className="absolute inset-0 cursor-pointer"
          onClick={(e) => fireAt(e.clientX, e.clientY)}
          type="button"
        />
        {TILES.map(({ id, icon: Icon, tone, place }, i) => {
          const open = found.includes(id);
          return (
            <PrintButton
              aria-label={
                open
                  ? `Found: a ${id}`
                  : `Covered tile ${i + 1} of ${TILES.length}`
              }
              className={cn("absolute size-14 rounded-2xl", place)}
              data-demo-fire={id === "moon" ? "" : undefined}
              key={id}
              onClick={(e) => {
                fireOn(e.currentTarget);
                if (!open) {
                  setFound((list) => [...list, id]);
                }
              }}
              size="icon"
              tone={open ? "paper" : tone}
            >
              {open ? (
                <Icon className="size-6" strokeWidth={2.5} />
              ) : (
                <span aria-hidden className="text-2xl">
                  ?
                </span>
              )}
            </PrintButton>
          );
        })}
        <SparkleBurst count={22} ref={burst} size={1.35} />
      </div>

      <p className="text-muted-foreground text-sm">
        Press a tile to find what is under it. The pad sparks wherever you press
        it.
      </p>
    </div>
  );
}
