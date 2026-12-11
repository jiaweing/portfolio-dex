"use client";

import {
  type ComponentProps,
  type CSSProperties,
  useEffect,
  useRef,
} from "react";

import { cn } from "@/lib/utils";

type PointerParallaxProps = Omit<ComponentProps<"div">, "ref"> & {
  /** What the pointer is measured against: this element or the whole window */
  track?: "self" | "window";
  /** How much of the gap to the pointer the layers close each frame, 0 to 1 */
  ease?: number;
};

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

/**
 * Writes the pointer's position on itself as --px and --py, each from -1 to
 * 1 with 0 in the middle, easing toward it frame by frame. A ParallaxLayer
 * inside multiplies them by its own depth. Nothing moves for touch or when
 * the visitor asks for less motion.
 */
function PointerParallax({
  track = "window",
  ease = 0.08,
  className,
  children,
  ...props
}: PointerParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");
    let frame = 0;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;

    const tick = () => {
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      // Stop the loop once it has caught up, and start it again on a move
      frame =
        Math.abs(tx - x) + Math.abs(ty - y) > 0.001
          ? requestAnimationFrame(tick)
          : 0;
    };

    const aim = (nextX: number, nextY: number) => {
      tx = clamp(nextX);
      ty = clamp(nextY);
      if (!frame) {
        frame = requestAnimationFrame(tick);
      }
    };

    const move = (event: PointerEvent) => {
      if (reduce.matches || !fine.matches || event.pointerType === "touch") {
        return;
      }
      const rect = el.getBoundingClientRect();
      if (track === "window") {
        // Scrolled out of sight, so there is nothing to move
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
          return;
        }
        aim(
          (event.clientX / window.innerWidth - 0.5) * 2,
          (event.clientY / window.innerHeight - 0.5) * 2
        );
        return;
      }
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      aim(
        ((event.clientX - rect.left) / rect.width - 0.5) * 2,
        ((event.clientY - rect.top) / rect.height - 0.5) * 2
      );
    };

    // The layers drift back to the middle when the pointer leaves
    const rest = () => aim(0, 0);

    // Asking for less motion part way through puts everything back at once
    const settle = () => {
      if (!reduce.matches) {
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      x = 0;
      y = 0;
      tx = 0;
      ty = 0;
      el.style.removeProperty("--px");
      el.style.removeProperty("--py");
    };

    if (track === "window") {
      window.addEventListener("pointermove", move, { passive: true });
    } else {
      el.addEventListener("pointermove", move, { passive: true });
      el.addEventListener("pointerleave", rest);
    }
    reduce.addEventListener("change", settle);

    return () => {
      window.removeEventListener("pointermove", move);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", rest);
      reduce.removeEventListener("change", settle);
      cancelAnimationFrame(frame);
    };
  }, [track, ease]);

  return (
    <div
      className={cn("relative", className)}
      data-slot="pointer-parallax"
      ref={ref}
      {...props}
    >
      {children}
    </div>
  );
}

type ParallaxLayerProps = ComponentProps<"div"> & {
  /**
   * How many pixels it moves when the pointer reaches an edge. A negative
   * depth moves against the pointer, as things far away seem to.
   */
  depth: number;
};

/** One layer of a PointerParallax. It moves by its own depth. */
function ParallaxLayer({
  depth,
  className,
  style,
  ...props
}: ParallaxLayerProps) {
  return (
    <div
      className={cn(
        "will-change-transform [transform:translate3d(calc(var(--px,0)*var(--parallax-depth)*1px),calc(var(--py,0)*var(--parallax-depth)*1px),0)]",
        className
      )}
      data-slot="parallax-layer"
      style={{ "--parallax-depth": depth, ...style } as CSSProperties}
      {...props}
    />
  );
}

export {
  ParallaxLayer,
  type ParallaxLayerProps,
  PointerParallax,
  type PointerParallaxProps,
};
