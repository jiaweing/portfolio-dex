"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { type ComponentProps, useEffect, useRef } from "react";
import {
  type ChevronProps,
  type DayButtonProps,
  DayPicker,
} from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navButton = cn(
  buttonVariants({ size: "icon", variant: "ghost" }),
  "max-md:size-10 aria-disabled:pointer-events-none aria-disabled:opacity-50"
);

const classNames = {
  button_next: navButton,
  button_previous: navButton,
  caption_label: "font-medium text-sm",
  day: "flex-1 p-0 text-center",
  month: "flex w-full flex-col gap-2",
  month_caption: "flex h-9 items-center justify-center max-md:h-10",
  month_grid: "w-full border-collapse",
  months: "relative flex flex-col gap-4",
  nav: "absolute inset-x-0 top-0 flex items-center justify-between",
  // The band between the two ends of a range, rounded where a week breaks it
  range_end: "rounded-r-full bg-muted",
  range_middle: "bg-muted first:rounded-l-full last:rounded-r-full",
  range_start: "rounded-l-full bg-muted",
  week: "mt-1 flex w-full",
  weekday: "flex-1 font-normal text-muted-foreground text-xs",
  weekdays: "flex",
};

function CalendarChevron({ className, orientation }: ChevronProps) {
  const Icon = orientation === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return <Icon className={cn("size-4", className)} />;
}

function CalendarDayButton({
  className,
  day: _day,
  modifiers,
  ...props
}: DayButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // The arrow keys move the calendar's focus; the button has to follow it
  useEffect(() => {
    if (modifiers.focused) {
      ref.current?.focus();
    }
  }, [modifiers.focused]);
  return (
    <button
      {...props}
      className={cn(
        buttonVariants({ variant: "ghost" }),
        "h-(--cell-size) w-full min-w-(--cell-size) px-0 font-normal tabular-nums aria-disabled:opacity-50",
        modifiers.today && "font-semibold",
        modifiers.outside && "text-muted-foreground",
        modifiers.range_middle &&
          "hover:bg-foreground/10 dark:hover:bg-foreground/10",
        modifiers.selected &&
          !modifiers.range_middle &&
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground dark:hover:bg-primary",
        className
      )}
      ref={ref}
      type="button"
    />
  );
}

const components = { Chevron: CalendarChevron, DayButton: CalendarDayButton };

/* The shadcn calendar. It fills the popover or drawer around it, with taller
   days on a phone. The caption is always a label: the month and year
   dropdowns of react-day-picker are the browser's own selects. */
function Calendar({ className, ...props }: ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays
      {...props}
      captionLayout="label"
      className={cn(
        "w-full [--cell-size:--spacing(9)] max-md:[--cell-size:--spacing(10)]",
        className
      )}
      classNames={classNames}
      components={components}
      data-slot="calendar"
    />
  );
}

export { Calendar };
