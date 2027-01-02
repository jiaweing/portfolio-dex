"use client";

import {
  type ComponentProps,
  type CSSProperties,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import {
  EDGE,
  HEIGHT,
  KEYFRAMES,
  SCENES,
  type Season as SceneSeason,
} from "@/registry/jiaweing/seasonal-garland/seasonal-garland-scenes";

// An alias, not "export ... from": shadcn does not fix the path in that form
type Season = SceneSeason;

type SeasonalGarlandProps = Omit<ComponentProps<"div">, "children"> & {
  /** Which trim to draw */
  season: Season;
  /**
   * The edge of the nearest `relative` parent to straddle. `bottom` piles
   * things up on the edge and lets them hang below it, `top` hangs them
   * down from the top of the container.
   */
  edge?: "top" | "bottom";
};

/**
 * Seasonal trim straddling an edge of the nearest `relative` parent. By
 * default it sits on the bottom edge, like where a page meets its footer;
 * `edge="top"` hangs it from the top of a container instead.
 */
function SeasonalGarland({
  season,
  edge = "bottom",
  className,
  style,
  ...props
}: SeasonalGarlandProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const id = `sg${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width))
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Scene = SCENES[season];

  return (
    <div
      aria-hidden
      // The scenes draw a little past both ends, so trim them to the parent's width
      className={cn(
        "pointer-events-none absolute inset-x-0 z-20 h-(--garland-height) overflow-x-clip",
        edge === "bottom"
          ? "bottom-(--garland-offset)"
          : "top-(--garland-offset)",
        className
      )}
      data-slot="seasonal-garland"
      ref={ref}
      style={
        {
          "--garland-height": `${HEIGHT}px`,
          "--garland-offset": `${edge === "bottom" ? EDGE - HEIGHT : -EDGE}px`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {width > 0 ? (
        // biome-ignore lint/a11y/noSvgWithoutTitle: decorative trim, hidden from assistive tech by its wrapper
        <svg
          className="overflow-visible"
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          width={width}
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{KEYFRAMES}</style>
          <Scene id={id} width={width} />
        </svg>
      ) : null}
    </div>
  );
}

export { type Season, SeasonalGarland, type SeasonalGarlandProps };
