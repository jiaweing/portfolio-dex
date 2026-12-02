"use client";

import {
  type ComponentProps,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type CountUpProps = Omit<ComponentProps<"span">, "children"> & {
  /** The number it lands on */
  to: number;
  /** Where it starts */
  from?: number;
  /** Length of the count, in milliseconds */
  duration?: number;
  /** Digits after the decimal point */
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** BCP 47 locale for the separators, such as "en-US" or "de-DE" */
  locale?: string;
  /** How much of it must be on screen before it starts, 0 to 1 */
  threshold?: number;
  /** Count again every time it comes back into view */
  repeat?: boolean;
};

/**
 * Counts up the first time it scrolls into view, fast at first and then
 * settling. Screen readers hear the final number at once, and reduced
 * motion shows it without the count.
 */
function CountUp({
  to,
  from = 0,
  duration = 1600,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale,
  threshold = 0.4,
  repeat = false,
  className,
  ...props
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(from);
  const [inView, setInView] = useState(false);

  const format = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [locale, decimals]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          if (!repeat) {
            observer.disconnect();
          }
        } else if (repeat) {
          setInView(false);
          setValue(from);
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, repeat, from]);

  useEffect(() => {
    if (!inView) {
      return;
    }
    // Reduced motion lands on the final number in the first frame
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let frame = 0;
    const start = performance.now();
    const factor = 10 ** decimals;
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 4;
      setValue(Math.round((from + (to - from) * eased) * factor) / factor);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, from, to, duration, decimals]);

  return (
    <span
      className={cn("tabular-nums", className)}
      data-slot="count-up"
      ref={ref}
      {...props}
    >
      <span className="sr-only">
        {prefix}
        {format.format(to)}
        {suffix}
      </span>
      <span aria-hidden="true">
        {prefix}
        {format.format(inView ? value : from)}
        {suffix}
      </span>
    </span>
  );
}

export { CountUp, type CountUpProps };
