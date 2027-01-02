"use client";

import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

import { cn } from "@/lib/utils";

/** One step along the chart: a label for the axis and a number per series */
type GrowthPoint = Record<string, string | number>;

interface GrowthSeries {
  /** The field of each point that holds this line's number */
  key: string;
  /** The name shown on the toggle and in the tooltip */
  label: string;
  /** CSS colour of the line */
  color: string;
  /** A small logo or icon for the toggle. A dot in the line's colour if left out. */
  icon?: ReactNode;
}

type GrowthChartProps = Omit<ComponentProps<"div">, "children"> & {
  /** The points, oldest first */
  data: GrowthPoint[];
  /** The lines to draw, in the order of the toggles */
  series: readonly GrowthSeries[];
  /** The field of each point that holds its axis label */
  xKey?: string;
  /** Keys of the lines that start switched off */
  defaultHidden?: readonly string[];
  /** Height of the chart in pixels */
  height?: number;
  /** Show each line's name on its toggle. Without it a toggle is just its icon. */
  showLabels?: boolean;
  /** How a number is written in the tooltip */
  format?: (value: number) => string;
};

type GrowthTotalsProps = Omit<ComponentProps<"dl">, "children"> & {
  /** The same points the chart draws */
  data: GrowthPoint[];
  /** The same lines the chart draws */
  series: readonly GrowthSeries[];
  /** Index of the point whose numbers show. Defaults to the last one. */
  at?: number;
  /** Index of the point to compare with. Defaults to the one before. */
  from?: number;
  /** How a number is written */
  format?: (value: number) => string;
};

interface TipEntry {
  color: string;
  name: string;
  value: number;
}

const UNSAFE_ID = /[^a-zA-Z0-9_-]/g;
const REDUCED = "(prefers-reduced-motion: reduce)";

const plain = (value: number) => value.toLocaleString("en-US");

const numberAt = (point: GrowthPoint | undefined, key: string) => {
  const raw = point?.[key];
  return typeof raw === "number" ? raw : 0;
};

/** Recharts fills in `active`, `payload` and `label` when it draws this */
function ChartTip({
  active,
  payload,
  label,
  format = plain,
}: {
  active?: boolean;
  payload?: TipEntry[];
  label?: string | number;
  format?: (value: number) => string;
}) {
  if (!(active && payload?.length)) {
    return null;
  }
  // Largest first, so the line on top of the chart is on top of the list
  const entries = [...payload].sort((a, b) => b.value - a.value);
  return (
    <div className="rounded-xl bg-popover/95 p-3 text-popover-foreground shadow-lg ring-1 ring-foreground/10 backdrop-blur-sm">
      <p className="mb-2 font-medium text-sm">{label}</p>
      <div className="space-y-1">
        {entries.map((entry) => (
          <div
            className="flex items-center justify-between gap-4 text-xs"
            key={entry.name}
          >
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block size-2 rounded-full bg-(--dot)"
                style={{ "--dot": entry.color } as CSSProperties}
              />
              <span className="text-muted-foreground">{entry.name}</span>
            </span>
            <span className="font-medium tabular-nums">
              {format(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Several counts over time as soft filled lines, with a toggle per line so a
 * large one can be switched off to let the small ones show their shape.
 */
function GrowthChart({
  data,
  series,
  xKey = "label",
  defaultHidden,
  height = 320,
  showLabels = true,
  format,
  className,
  ...props
}: GrowthChartProps) {
  const uid = useId().replace(UNSAFE_ID, "");
  const [hidden, setHidden] = useState<ReadonlySet<string>>(
    () => new Set(defaultHidden)
  );
  const [still, setStill] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(REDUCED);
    const read = () => setStill(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  const toggle = (key: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const lines = series.map((line) => ({
    ...line,
    fillId: `${uid}-${line.key.replace(UNSAFE_ID, "")}`,
  }));

  return (
    <div
      className={cn("w-full space-y-3", className)}
      data-slot="growth-chart"
      {...props}
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {lines.map((line) => {
          const off = hidden.has(line.key);
          return (
            <button
              aria-label={showLabels ? undefined : line.label}
              aria-pressed={!off}
              className={cn(
                "inset-ring inline-flex h-7 min-w-7 items-center justify-center gap-1.5 rounded-full text-foreground text-xs outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                showLabels && "px-2.5",
                off
                  ? "inset-ring-border opacity-40"
                  : "inset-ring-(--line) bg-(--line)/12"
              )}
              key={line.key}
              onClick={() => toggle(line.key)}
              style={{ "--line": line.color } as CSSProperties}
              title={line.label}
              type="button"
            >
              {line.icon ?? (
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-(--line)"
                />
              )}
              {showLabels ? <span>{line.label}</span> : null}
            </button>
          );
        })}
      </div>

      <div
        className="h-(--chart-height)"
        style={{ "--chart-height": `${height}px` } as CSSProperties}
      >
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart
            data={data}
            margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
          >
            <defs>
              {lines.map((line) => (
                <linearGradient
                  id={line.fillId}
                  key={line.key}
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor={line.color} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={line.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey={xKey}
              minTickGap={24}
              padding={{ left: 24, right: 0 }}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickLine={false}
            />
            <Tooltip content={<ChartTip format={format} />} />
            {lines
              .filter((line) => !hidden.has(line.key))
              .map((line) => (
                <Area
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  dataKey={line.key}
                  dot={false}
                  fill={`url(#${line.fillId})`}
                  isAnimationActive={!still}
                  key={line.key}
                  name={line.label}
                  stroke={line.color}
                  strokeWidth={2}
                  type="monotone"
                />
              ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * The latest number of every line as a tile, with how far it moved since an
 * earlier point: green when it went up, red when it went down.
 */
function GrowthTotals({
  data,
  series,
  at,
  from,
  format = plain,
  className,
  ...props
}: GrowthTotalsProps) {
  const last = at ?? data.length - 1;
  const first = from ?? last - 1;
  const tiles = series.map((line) => {
    const value = numberAt(data[last], line.key);
    // With nothing earlier to compare with, the tile shows no change at all
    const change = first >= 0 ? value - numberAt(data[first], line.key) : 0;
    return { ...line, change, value };
  });

  return (
    <dl
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-1.5",
        className
      )}
      data-slot="growth-totals"
      {...props}
    >
      {tiles.map((tile) => (
        <div className="rounded-2xl bg-muted/60 px-3 py-2.5" key={tile.key}>
          <dt className="flex items-center gap-1.5 text-muted-foreground text-xs">
            {tile.icon ?? (
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-(--dot)"
                style={{ "--dot": tile.color } as CSSProperties}
              />
            )}
            {tile.label}
          </dt>
          <dd className="mt-1.5 flex items-baseline gap-1.5 font-semibold text-xl tabular-nums leading-none">
            {format(tile.value)}
            {tile.change === 0 ? null : (
              <span
                className={cn(
                  "font-medium text-xs",
                  tile.change > 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                )}
              >
                {tile.change > 0 ? "+" : "-"}
                {format(Math.abs(tile.change))}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export {
  GrowthChart,
  type GrowthChartProps,
  type GrowthPoint,
  type GrowthSeries,
  GrowthTotals,
  type GrowthTotalsProps,
};
