"use client";

import {
  type ComponentProps,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type SpringNumberProps = Omit<ComponentProps<"span">, "children"> & {
  /** The number to show. It springs to every new value. */
  value: number;
  /** Where it starts when it first appears */
  from?: number;
  /** How hard the spring pulls. Lower counts more slowly. */
  stiffness?: number;
  /** How much the spring is held back. Lower swings past the number first. */
  damping?: number;
  /** The weight on the spring. Heavier is slower to start and to stop. */
  mass?: number;
  /** Digits after the decimal point */
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Groups digits as a locale does, such as "en-US". Left out, the number is plain. */
  locale?: string;
  /** The widest number it will show. Its width is held from the first frame. */
  reserve?: number;
};

// The spring is worked out in steps this long, in seconds, so a slow frame
// cannot throw it off
const STEP = 1 / 240;
// The longest gap one frame may cover, for a tab that was in the background
const LONGEST_FRAME = 0.1;
// Both the shown number and its reserved width sit in one grid cell
const CELL = "col-start-1 row-start-1";

/**
 * A number on a spring. It counts from `from` to `value` when it appears,
 * then springs to every new value from wherever it is, keeping its speed if
 * the value changes part way. Screen readers hear the real value at once,
 * and reduced motion shows it with no count.
 */
function SpringNumber({
  value,
  from = 0,
  stiffness = 20,
  damping = 10,
  mass = 1.5,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale,
  reserve,
  className,
  ...props
}: SpringNumberProps) {
  const [display, setDisplay] = useState(from);
  const [reduced, setReduced] = useState(false);
  // Where the number is and how fast it moves, kept between values
  const body = useRef({ at: from, speed: 0 });
  const factor = 10 ** decimals;

  const format = useMemo(() => {
    // No locale means no grouping, so server and browser always agree
    if (locale === undefined) {
      return (n: number) => n.toFixed(decimals);
    }
    const formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return (n: number) => formatter.format(n);
  }, [locale, decimals]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const state = body.current;
    if (reduced) {
      state.at = value;
      state.speed = 0;
      setDisplay(value);
      return;
    }
    const weight = Math.max(0.01, mass);
    // Close enough that the shown digits can no longer change
    const still = 0.05 / factor;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      let left = Math.min(LONGEST_FRAME, (now - last) / 1000);
      last = now;
      while (left > 0) {
        const dt = Math.min(left, STEP);
        const pull = -stiffness * (state.at - value) - damping * state.speed;
        state.speed += (pull / weight) * dt;
        state.at += state.speed * dt;
        left -= dt;
      }
      const settled =
        Math.abs(state.at - value) < still &&
        Math.abs(state.speed) < still * 10;
      if (settled) {
        state.at = value;
        state.speed = 0;
      }
      // Adding zero turns a rounded -0 into 0, which would print as "-0"
      setDisplay(Math.round(state.at * factor) / factor + 0);
      if (!settled) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, stiffness, damping, mass, factor, reduced]);

  const held = reserve !== undefined;

  return (
    <span
      className={cn("tabular-nums", held && "inline-grid", className)}
      data-slot="spring-number"
      {...props}
    >
      <span className="sr-only">
        {prefix}
        {format(value)}
        {suffix}
      </span>
      {reserve === undefined ? null : (
        <span aria-hidden="true" className={cn("invisible", CELL)}>
          {prefix}
          {format(reserve)}
          {suffix}
        </span>
      )}
      <span aria-hidden="true" className={held ? CELL : undefined}>
        {prefix}
        {format(display)}
        {suffix}
      </span>
    </span>
  );
}

export { SpringNumber, type SpringNumberProps };
