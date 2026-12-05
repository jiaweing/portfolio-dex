"use client";

import { useEffect, useRef } from "react";
import type { Metal } from "@/lib/sponsor-tiers";
import { cn } from "@/lib/utils";
import "./metal.css";

/* A plate of metal that catches the light. Under a mouse the sheen follows
   the pointer and the plate tilts a few degrees toward it. The pointer only
   writes three CSS numbers (see metal.css), once a frame, and the plate's
   box is measured once per visit of the pointer, so moving over it lays
   nothing out. Touch and reduced motion leave the plate at rest. */

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function MetalPlate({
  metal,
  className,
  children,
}: {
  metal: Metal;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const plate = ref.current;
    if (!plate) {
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let box: DOMRect | null = null;
    let frame = 0;

    const forgetBox = () => {
      box = null;
    };

    const rest = () => {
      cancelAnimationFrame(frame);
      box = null;
      plate.style.removeProperty("--plate-x");
      plate.style.removeProperty("--plate-y");
      delete plate.dataset.live;
    };

    // Reduced motion switched on while the light was live: put the plate
    // back at rest at once, without the slow glide home
    const settle = () => {
      if (!still.matches) {
        return;
      }
      plate.style.transition = "none";
      rest();
      plate.getBoundingClientRect();
      plate.style.removeProperty("transition");
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || still.matches) {
        return;
      }
      box ??= plate.getBoundingClientRect();
      const x = clamp((event.clientX - box.left) / box.width);
      const y = clamp((event.clientY - box.top) / box.height);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        plate.style.setProperty("--plate-x", x.toFixed(3));
        plate.style.setProperty("--plate-y", y.toFixed(3));
        plate.dataset.live = "";
      });
    };

    plate.addEventListener("pointermove", move);
    plate.addEventListener("pointerleave", rest);
    still.addEventListener("change", settle);
    // The page moved under the pointer: measure again on the next move
    window.addEventListener("scroll", forgetBox, { passive: true });
    window.addEventListener("resize", forgetBox);
    return () => {
      rest();
      plate.removeEventListener("pointermove", move);
      plate.removeEventListener("pointerleave", rest);
      still.removeEventListener("change", settle);
      window.removeEventListener("scroll", forgetBox);
      window.removeEventListener("resize", forgetBox);
    };
  }, []);

  return (
    <div className={cn("metal-plate", className)} data-metal={metal} ref={ref}>
      {children}
    </div>
  );
}
