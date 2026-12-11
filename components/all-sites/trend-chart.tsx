"use client";

import { useTheme } from "next-themes";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { longDay, shortDay } from "@/lib/all-sites/format";
import type { DayPoint, SourceId } from "@/lib/all-sites/types";
import { SOURCES, SourceDot } from "./sources";

/* The sources' daily numbers on one time line. Each line has its own scale,
   so a source with smaller numbers still shows its shape; the tooltip gives
   the real numbers. */

interface TooltipEntry {
  dataKey: SourceId;
  value: number;
}

function DayTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!(active && payload?.length && label)) {
    return null;
  }
  return (
    <div className="rounded-xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="mb-2 font-medium text-foreground text-sm">
        {longDay(label)}
      </p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            className="flex items-center justify-between gap-4 text-xs"
            key={entry.dataKey}
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <SourceDot source={entry.dataKey} />
              {SOURCES[entry.dataKey].name} {SOURCES[entry.dataKey].unit}
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {entry.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendChart({
  days,
  sources,
}: {
  days: DayPoint[];
  sources: SourceId[];
}) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const axis = dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)";
  const grid = dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const shown = sources.filter((s) => days.some((d) => d[s] !== undefined));
  if (!shown.length) {
    return null;
  }
  return (
    <figure className="space-y-2">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground text-xs">
        {shown.map((s) => (
          <span className="flex items-center gap-1.5" key={s}>
            <SourceDot source={s} />
            {SOURCES[s].name} {SOURCES[s].unit}
          </span>
        ))}
        {shown.length > 1 && <span>each line on its own scale</span>}
      </figcaption>
      <div className="h-56 sm:h-64" data-site-chrome="all-sites-chart">
        <ResponsiveContainer height="100%" width="100%">
          <LineChart
            data={days}
            margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
          >
            <CartesianGrid
              stroke={grid}
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="date"
              minTickGap={24}
              tick={{ fontSize: 11, fill: axis }}
              tickFormatter={shortDay}
              tickLine={false}
            />
            {shown.map((s) => (
              <YAxis
                // Headroom so a peak does not touch the top edge
                domain={[0, (max: number) => Math.max(1, max * 1.1)]}
                hide
                key={s}
                yAxisId={s}
              />
            ))}
            <Tooltip content={<DayTooltip />} />
            {shown.map((s) => (
              <Line
                activeDot={{ r: 4, strokeWidth: 0 }}
                connectNulls={false}
                dataKey={s}
                dot={false}
                isAnimationActive={false}
                key={s}
                stroke={SOURCES[s].color}
                strokeWidth={2}
                type="monotone"
                yAxisId={s}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
