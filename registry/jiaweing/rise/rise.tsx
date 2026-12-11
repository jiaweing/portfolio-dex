"use client";

import {
  type CSSProperties,
  type HTMLAttributes,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

/**
 * True once the element has scrolled into view. It never goes back, so
 * whatever it starts plays once.
 */
function useSeen<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, seen]);

  return [ref, seen] as const;
}

type RiseDirection = "up" | "down" | "left" | "right";

// Typed for any element, so the same props fit a div and a list item alike
type RiseProps = HTMLAttributes<HTMLElement> & {
  /** Milliseconds to wait before it rises, for staggering a group */
  delay?: number;
  /** How far from its place it starts, in pixels */
  distance?: number;
  /** Length of the rise, in milliseconds */
  duration?: number;
  /** How much of it must be on screen before it rises, 0 to 1 */
  threshold?: number;
  /** The way it travels as it comes in */
  direction?: RiseDirection;
  /** A list item, when it sits in a list */
  as?: "div" | "li";
};

// Where it waits before it comes in, as a share of `distance` on each axis
const START: Record<RiseDirection, { x: number; y: number }> = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
};

/**
 * Rises into place once, the first time it scrolls into view. It sets
 * data-in="true" from then on, so anything inside can wait for the same
 * moment. Reduced motion shows it in place from the start.
 */
function Rise({
  as = "div",
  delay = 0,
  distance = 26,
  duration = 600,
  threshold = 0.15,
  direction = "up",
  className,
  style,
  ...props
}: RiseProps) {
  // Both element types at once, so one ref fits whichever tag is drawn
  const [ref, seen] = useSeen<HTMLDivElement & HTMLLIElement>(threshold);
  const start = START[direction];

  const shared = {
    ...props,
    className: cn(
      "transition-[opacity,translate] delay-[var(--rise-delay)] duration-[var(--rise-duration)] ease-[cubic-bezier(0.21,0.47,0.32,0.98)]",
      "motion-reduce:translate-none motion-reduce:opacity-100 motion-reduce:transition-none",
      seen
        ? "translate-x-0 translate-y-0 opacity-100"
        : "translate-x-[var(--rise-x)] translate-y-[var(--rise-y)] opacity-0",
      className
    ),
    "data-in": seen,
    "data-slot": "rise",
    style: {
      "--rise-delay": `${delay}ms`,
      "--rise-duration": `${duration}ms`,
      "--rise-x": `${start.x * distance}px`,
      "--rise-y": `${start.y * distance}px`,
      ...style,
    } as CSSProperties,
  };

  if (as === "li") {
    return <li {...shared} ref={ref} />;
  }
  return <div {...shared} ref={ref} />;
}

export { Rise, type RiseDirection, type RiseProps, useSeen };
