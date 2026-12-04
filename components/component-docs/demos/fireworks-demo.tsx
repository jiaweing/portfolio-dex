"use client";

import { useRef, useState } from "react";
import { PrintButton } from "@/registry/jiaweing/print-button/print-button";
import {
  type FireworkKind,
  Fireworks,
  type FireworksHandle,
} from "@/registry/jiaweing/room/fireworks";
import { Bleed, type ChipOption, Chips } from "./room-parts/bits";
import { Skyline } from "./room-parts/scenes";

const KINDS: ChipOption<FireworkKind>[] = [
  { value: "ball", label: "Ball" },
  { value: "ring", label: "Ring" },
  { value: "willow", label: "Willow" },
];

/** A few fixed stars, as dots */
const STARS =
  "radial-gradient(1.5px 1.5px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 31% 9%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 47% 26%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 66% 12%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 82% 30%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 91% 8%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 22% 40%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 58% 44%, #fff 50%, transparent 51%)";

export default function FireworksDemo() {
  const fireworks = useRef<FireworksHandle>(null);
  const [kind, setKind] = useState<FireworkKind>("ball");
  // Starts at 1, so the first volley goes up as the page opens
  const [volleys, setVolleys] = useState(1);

  return (
    <Bleed className="flex h-[28rem] flex-col bg-[oklch(0.17_0.06_272)]" night>
      <div className="relative min-h-0 flex-1">
        <div
          aria-hidden
          className="absolute inset-0 opacity-70"
          style={{ backgroundImage: STARS }}
        />
        <Skyline className="absolute inset-x-0 bottom-0 h-[52%] w-full" />
        {/* The whole sky is one button: a shell goes up to where it is pressed */}
        <button
          aria-label="Send a shell up to this spot"
          className="absolute inset-0 cursor-pointer"
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            fireworks.current?.fire({
              x: (e.clientX - box.left) / box.width,
              y: (e.clientY - box.top) / box.height,
              kind,
            });
          }}
          type="button"
        />
        <p className="pointer-events-none absolute top-4 left-4 font-semibold text-foreground/70 text-xs">
          Press the sky to send one up
        </p>
        <Fireworks ref={fireworks} sparklers={2} trigger={volleys} />
      </div>

      {/* The roof it is all let off from */}
      <div className="relative flex shrink-0 flex-wrap items-center justify-between gap-3 bg-[oklch(0.1_0.03_275)] px-4 py-4 sm:px-6">
        <Chips
          label="The shell a press sends up"
          onChange={setKind}
          options={KINDS}
          value={kind}
        />
        <PrintButton
          data-demo-fire
          onClick={() => setVolleys((n) => n + 1)}
          size="sm"
          tone="lime"
        >
          Launch a volley
        </PrintButton>
      </div>
    </Bleed>
  );
}
