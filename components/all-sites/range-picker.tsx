"use client";

import { parseISO } from "date-fns";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toggleVariants } from "@/components/ui/toggle";
import { daySpan, longDay } from "@/lib/all-sites/format";
import {
  addDays,
  type DayRange,
  earliestDay,
  PRESETS,
  parseRange,
  pickDay,
  presetRange,
  todaySgt,
} from "@/lib/all-sites/range";
import { dayOf, parseDay } from "@/lib/day-text";
import { cn } from "@/lib/utils";

/* Preset ranges plus any custom span of whole days, ending yesterday at the
   latest. The value is what the API takes: a preset id or "from..to". The
   custom days are typed, or picked in the calendar under them. */

const SHORT: Record<string, string> = {
  "7d": "7d",
  "28d": "28d",
  "90d": "90d",
  "6mo": "6m",
  "12mo": "12m",
};

const ENDS = [
  { end: "from", label: "From" },
  { end: "to", label: "To" },
] as const;

const written = (day: string) => (day ? longDay(day) : "");

/** A range as the two fields show it */
const texts = ({ from, to }: DayRange): DayRange => ({
  from: written(from),
  to: written(to),
});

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
  const [typed, setTyped] = useState(() => texts(current));
  const [month, setMonth] = useState(() => parseISO(current.to));
  const from = parseDay(typed.from) ?? "";
  const to = parseDay(typed.to) ?? "";
  const valid = parseRange(`${from}..${to}`) !== null;
  const wrong = {
    from: !from || from < earliest || from > (to || latest),
    to: !to || to > latest || to < (from || earliest),
  };

  const type = (end: keyof DayRange, text: string) => {
    setTyped({ ...typed, [end]: text });
    const day = parseDay(text);
    if (day) {
      setMonth(parseISO(day));
    }
  };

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
            setTyped(texts(current));
            setMonth(parseISO(current.to));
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
          // Exactly seven days of the calendar wide. In the phone drawer the
          // Show button stays at the end, under the fade of what scrolls.
          className="w-69 gap-3 p-3 max-md:[--mask-offset-bottom:--spacing(12)] md:max-h-(--available-height) md:overflow-y-auto"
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
            <div className="grid grid-cols-2 gap-2">
              {ENDS.map(({ end, label }) => (
                <label
                  className="grid gap-1 text-xs"
                  htmlFor={`${id}-${end}`}
                  key={end}
                >
                  <span className="text-muted-foreground">{label}</span>
                  <Input
                    aria-invalid={typed[end] !== "" && wrong[end]}
                    autoComplete="off"
                    className="tabular-nums"
                    id={`${id}-${end}`}
                    onBlur={() => {
                      // What could not be read stays, so it can be put right
                      const day = parseDay(typed[end]);
                      if (day) {
                        setTyped({ ...typed, [end]: written(day) });
                      }
                    }}
                    onChange={(e) => type(end, e.target.value)}
                    placeholder={written(latest)}
                    required
                    spellCheck={false}
                    value={typed[end]}
                  />
                </label>
              ))}
            </div>
            <Calendar
              disabled={[
                { before: parseISO(earliest) },
                { after: parseISO(latest) },
              ]}
              endMonth={parseISO(latest)}
              mode="range"
              month={month}
              onMonthChange={setMonth}
              onSelect={(_, day) =>
                setTyped(texts(pickDay({ from, to }, dayOf(day))))
              }
              selected={{
                from: from ? parseISO(from) : undefined,
                to: to ? parseISO(to) : undefined,
              }}
              startMonth={parseISO(earliest)}
              today={parseISO(todaySgt())}
            />
            <div className="grid max-md:sticky max-md:bottom-0 max-md:bg-popover max-md:pt-2">
              <Button
                className="max-md:h-10"
                disabled={!valid}
                size="sm"
                type="submit"
              >
                Show
              </Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </fieldset>
  );
}
