"use client";

import {
  type ComponentProps,
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type MonthBarsProps = Omit<ComponentProps<"ol">, "children" | "ref"> & {
  /** One number per bar, in order. Twelve of them make a year from January. */
  values: readonly number[];
  /** What the chart shows, for a screen reader, such as "Posts per month" */
  label: string;
  /** The value a full height bar stands for. Defaults to the largest value. */
  max?: number;
  /** The shortest a bar gets, in percent, so a small month still shows */
  floor?: number;
  /** The name of each bar, read out and used to describe it */
  names?: readonly string[];
  /** The short mark under each bar. Defaults to the first letter of its name. */
  marks?: readonly string[];
  /** How a value is written above its bar */
  format?: (value: number) => string;
  /** How one bar reads out, from its index and value */
  describe?: (index: number, value: number) => string;
  /** CSS colour of the bars */
  color?: string;
  /** CSS colour of the tallest bar */
  peakColor?: string;
  /** Height of the chart in pixels */
  height?: number;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const STYLES = `
.jw-mbars-bar {
  transform-origin: bottom;
  transition: scale 800ms cubic-bezier(0.2, 1.2, 0.3, 1) calc(var(--i) * 55ms + 200ms);
}
.jw-mbars-value {
  transition: opacity 200ms ease calc(var(--i) * 55ms + 700ms);
}
.jw-mbars[data-in="false"] .jw-mbars-bar { scale: 1 0; }
.jw-mbars[data-in="false"] .jw-mbars-value { opacity: 0; }
.jw-mbars li:hover .jw-mbars-value { opacity: 1; transition-delay: 0ms; }
@media (prefers-reduced-motion: reduce) {
  .jw-mbars .jw-mbars-bar { scale: 1 1 !important; transition: none; }
  .jw-mbars .jw-mbars-value { transition: none; }
}
`;

/**
 * A bar for each month, as tall as its share of the largest, growing up from
 * the floor one after another when the chart scrolls into view. The tallest
 * bar takes the accent colour and keeps its value on show; the others show
 * theirs on hover.
 */
function MonthBars({
  values,
  label,
  max,
  floor = 3,
  names = MONTHS,
  marks,
  format,
  describe,
  color = "color-mix(in oklab, var(--primary) 28%, transparent)",
  peakColor = "var(--primary)",
  height = 170,
  className,
  style,
  ...props
}: MonthBarsProps) {
  const ref = useRef<HTMLOListElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const bars = useMemo(() => {
    const top = Math.max(0, ...values);
    const full = max ?? Math.max(1, top);
    // The first bar to reach the top is the peak, when anything happened at all
    const peak = top > 0 ? values.indexOf(top) : -1;
    return values.map((value, index) => {
      const name = names[index] ?? `${index + 1}`;
      return {
        // Names can repeat (two bars called "Week"), so the place goes in too
        key: `${name}-${index}`,
        name,
        mark: marks?.[index] ?? name.slice(0, 1),
        value,
        peak: index === peak,
        vars: {
          "--h": `${Math.min(100, Math.max(floor, (value / full) * 100))}%`,
          "--i": index,
        } as CSSProperties,
      };
    });
  }, [values, max, floor, names, marks]);

  const write = format ?? ((value: number) => value.toLocaleString("en-US"));

  return (
    <>
      <style>{STYLES}</style>
      <ol
        aria-label={label}
        className={cn(
          "jw-mbars grid h-(--bars-height) w-full grid-cols-[repeat(var(--bars),minmax(0,1fr))] gap-1 pt-5 sm:gap-2",
          className
        )}
        data-in={seen}
        data-slot="month-bars"
        ref={ref}
        style={
          {
            "--bars": Math.max(1, bars.length),
            "--bars-height": `${height}px`,
            "--bar": color,
            "--bar-peak": peakColor,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {bars.map((bar, index) => (
          <li
            aria-label={
              describe
                ? describe(index, bar.value)
                : `${bar.name}: ${write(bar.value)}`
            }
            className="grid h-full grid-rows-[1fr_auto] gap-1.5"
            data-peak={bar.peak}
            key={bar.key}
            style={bar.vars}
          >
            <span aria-hidden="true" className="relative block">
              <span
                className={cn(
                  "jw-mbars-value absolute inset-x-0 bottom-[calc(var(--h)+4px)] text-center font-semibold text-[10px] tabular-nums leading-none",
                  bar.peak
                    ? "text-foreground"
                    : "text-muted-foreground opacity-0"
                )}
              >
                {write(bar.value)}
              </span>
              <span
                className={cn(
                  "jw-mbars-bar absolute inset-x-0 bottom-0 h-(--h) rounded-t-sm",
                  bar.peak
                    ? "[background:var(--bar-peak)]"
                    : "[background:var(--bar)]"
                )}
              />
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "text-center font-semibold text-[11px] leading-none",
                bar.peak ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {bar.mark}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

export { MonthBars, type MonthBarsProps };
