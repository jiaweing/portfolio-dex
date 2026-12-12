"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  type SeasonalEffect,
  useSeasonalEffect,
} from "@/hooks/use-seasonal-effect";
import { cn } from "@/lib/utils";
import { Christmas } from "./seasonal-separator/christmas";
import { Easter } from "./seasonal-separator/easter";
import {
  LunarNewYear,
  NewYear,
  Valentines,
} from "./seasonal-separator/garlands";
import { EDGE, HEIGHT } from "./seasonal-separator/geometry";
import { Halloween } from "./seasonal-separator/halloween";

const SCENES: Record<
  NonNullable<SeasonalEffect>,
  (p: { width: number }) => React.ReactNode
> = {
  snow: Christmas,
  embers: Halloween,
  confetti: NewYear,
  blossoms: LunarNewYear,
  hearts: Valentines,
  eggs: Easter,
};

/**
 * Seasonal trim straddling an edge of the nearest `relative` parent. By default
 * it sits on the bottom edge where the page meets the footer; `edge="top"`
 * hangs it from the top of a container instead, like a table header.
 */
export function SeasonalSeparator({
  edge = "bottom",
  className = "hidden lg:block",
}: {
  edge?: "top" | "bottom";
  className?: string;
}) {
  const effect = useSeasonalEffect();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width))
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Scene = effect ? SCENES[effect] : null;
  const content = useMemo(
    () => (Scene && width > 0 ? <Scene width={width} /> : null),
    [Scene, width]
  );

  return (
    <div
      aria-hidden
      // The scene's snow runs past both ends of the line. Cut off sideways,
      // or the page grows wider than the screen and pans on an iPad.
      className={cn(
        "pointer-events-none absolute inset-x-0 z-20 overflow-x-clip",
        className
      )}
      ref={ref}
      style={
        edge === "bottom"
          ? { bottom: -(HEIGHT - EDGE), height: HEIGHT }
          : { top: -EDGE, height: HEIGHT }
      }
    >
      {content && (
        <svg
          className="overflow-visible"
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          width={width}
          xmlns="http://www.w3.org/2000/svg"
        >
          {content}
        </svg>
      )}
    </div>
  );
}
