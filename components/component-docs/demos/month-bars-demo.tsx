"use client";

import days from "@/data/contributions-2026.json";
import { MonthBars } from "@/registry/jiaweing/month-bars/month-bars";

// The calendar was saved on 30 Nov 2026, so the year stops at November
const MONTHS = 11;
const totals = Array.from({ length: MONTHS }, () => 0);
for (const day of days) {
  const month = Number.parseInt(day.date.slice(5, 7), 10) - 1;
  if (month < MONTHS) {
    totals[month] = (totals[month] ?? 0) + day.count;
  }
}

const compact = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  notation: "compact",
});

export default function MonthBarsDemo() {
  return (
    <div className="w-full max-w-xl">
      <p className="font-semibold text-sm">GitHub contributions per month</p>
      <p className="mb-2 text-muted-foreground text-xs">
        January to November 2026
      </p>
      <MonthBars
        color="oklch(0.72 0.12 202.9 / 0.55)"
        format={(value) => compact.format(value)}
        height={200}
        label="GitHub contributions per month, January to November 2026"
        peakColor="oklch(0.699 0.226 351.9)"
        values={totals}
      />
    </div>
  );
}
