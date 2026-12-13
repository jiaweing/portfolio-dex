"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toggleVariants } from "@/components/ui/toggle";
import { daySpan } from "@/lib/all-sites/format";
import {
  addDays,
  earliestDay,
  PRESETS,
  parseRange,
  presetRange,
  todaySgt,
} from "@/lib/all-sites/range";
import { cn } from "@/lib/utils";

/* Preset ranges plus any custom span of whole days, ending yesterday at the
   latest. The value is what the API takes: a preset id or "from..to". */

const SHORT: Record<string, string> = {
  "7d": "7d",
  "28d": "28d",
  "90d": "90d",
  "6mo": "6m",
  "12mo": "12m",
};

export function RangePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const latest = addDays(todaySgt(), -1);
  const earliest = earliestDay();
  const custom = value.includes("..");
  const current = parseRange(value) ?? presetRange("28d");
  const [from, setFrom] = useState(current.from);
  const [to, setTo] = useState(current.to);
  const valid = parseRange(`${from}..${to}`) !== null;

  const item = (active: boolean) =>
    cn(
      toggleVariants({ size: "sm" }),
      "h-8 min-w-0 rounded-full px-2.5 text-xs tabular-nums",
      active && "bg-muted text-foreground"
    );

  return (
    <fieldset className="m-0 flex min-w-0 flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">Date range</legend>
      {PRESETS.map((p) => (
        <button
          aria-label={`Last ${p.label}`}
          aria-pressed={value === p.id}
          className={item(value === p.id)}
          key={p.id}
          onClick={() => onChange(p.id)}
          type="button"
        >
          {SHORT[p.id]}
        </button>
      ))}
      <Popover
        onOpenChange={(next) => {
          setOpen(next);
          if (next) {
            setFrom(current.from);
            setTo(current.to);
          }
        }}
        open={open}
      >
        <PopoverTrigger aria-pressed={custom} className={item(custom)}>
          {custom ? daySpan(current.from, current.to) : "Custom"}
        </PopoverTrigger>
        <PopoverContent
          align="end"
          aria-label="Custom range"
          className="w-64 gap-3 p-3"
        >
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (valid) {
                onChange(`${from}..${to}`);
                setOpen(false);
              }
            }}
          >
            <label className="grid gap-1 text-xs" htmlFor={`${id}-from`}>
              <span className="text-muted-foreground">From</span>
              <Input
                id={`${id}-from`}
                max={to}
                min={earliest}
                onChange={(e) => setFrom(e.target.value)}
                required
                type="date"
                value={from}
              />
            </label>
            <label className="grid gap-1 text-xs" htmlFor={`${id}-to`}>
              <span className="text-muted-foreground">To</span>
              <Input
                id={`${id}-to`}
                max={latest}
                min={from}
                onChange={(e) => setTo(e.target.value)}
                required
                type="date"
                value={to}
              />
            </label>
            <Button disabled={!valid} size="sm" type="submit">
              Show
            </Button>
          </form>
        </PopoverContent>
      </Popover>
    </fieldset>
  );
}
