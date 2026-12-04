"use client";

import { useRef } from "react";
import {
  SparkleBurst,
  type SparkleBurstHandle,
} from "@/registry/jiaweing/room/sparkle-burst";

export default function SparkleBurstDemo() {
  const burst = useRef<SparkleBurstHandle>(null);
  return (
    <div className="relative h-80 w-full overflow-hidden rounded-xl">
      <button
        className="absolute inset-0 grid cursor-pointer place-items-center text-muted-foreground text-sm"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          burst.current?.fire({
            x: (e.clientX - r.left) / r.width,
            y: (e.clientY - r.top) / r.height,
          });
        }}
        type="button"
      >
        Click anywhere
      </button>
      <SparkleBurst ref={burst} />
    </div>
  );
}
