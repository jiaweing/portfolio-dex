"use client";

import type { ReactNode } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  StatRow,
  type StatRowItem,
} from "@/registry/jiaweing/stat-row/stat-row";

interface StatChipGroup {
  /** The numbers of the group, shown as tiles two across */
  items: readonly StatRowItem[];
  /** Small heading over the group, such as "last 30 days" */
  title: string;
}

interface StatChipNote {
  /** What the line is about, such as "Busiest month" */
  label: string;
  /** The answer, text or a link */
  value: ReactNode;
}

interface StatChipProps {
  /** The one number that shows on the chip itself */
  value: ReactNode;
  /** What the button says to a screen reader, number included */
  label: string;
  /** The groups of numbers inside the popover */
  groups: readonly StatChipGroup[];
  /** Heading of the popover */
  heading?: ReactNode;
  /** Small line beside the heading, such as "as of 1 Dec 2026" */
  caption?: ReactNode;
  /** Lines of plain facts under the tiles */
  notes?: readonly StatChipNote[];
  /** Replaces the three bar chart mark */
  icon?: ReactNode;
  /** Which side of the chip the popover opens on */
  side?: "top" | "bottom" | "left" | "right";
  /** How the popover lines up with the chip */
  align?: "start" | "center" | "end";
  /** Classes for the chip */
  className?: string;
  /** Classes for the popover */
  contentClassName?: string;
}

/** Three bars of a chart, in whatever colour the chip's text is */
function ChartMark() {
  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="currentColor"
      viewBox="0 0 16 16"
    >
      <rect height="6.5" rx="1.2" width="3.4" x="1.5" y="8" />
      <rect height="13" rx="1.2" width="3.4" x="6.3" y="1.5" />
      <rect height="9.5" rx="1.2" width="3.4" x="11.1" y="5" />
    </svg>
  );
}

/**
 * A small counter for a header or a footer: a chart mark and one number. A
 * click opens the rest in a popover, as groups of tiles with a few plain
 * lines under them.
 */
function StatChip({
  value,
  label,
  groups,
  heading,
  caption,
  notes,
  icon,
  side = "bottom",
  align = "center",
  className,
  contentClassName,
}: StatChipProps) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={label}
        className={cn(
          "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-md px-2 text-muted-foreground text-xs tabular-nums outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
        data-slot="stat-chip"
      >
        {icon ?? <ChartMark />}
        <span>{value}</span>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        className={cn(
          "w-[min(22rem,calc(100vw-2rem))] gap-0 p-1.5",
          contentClassName
        )}
        side={side}
      >
        {heading || caption ? (
          <div className="flex items-baseline justify-between gap-3 px-2.5 pt-2 pb-2.5">
            <p className="font-medium text-sm">{heading}</p>
            <p className="text-muted-foreground text-xs">{caption}</p>
          </div>
        ) : null}

        {groups.map((group) => (
          <section className="mt-2.5 first-of-type:mt-0" key={group.title}>
            <h3 className="px-2.5 pb-1.5 font-normal text-muted-foreground text-xs">
              {group.title}
            </h3>
            <StatRow columns={2} items={group.items} variant="tiles" />
          </section>
        ))}

        {notes && notes.length > 0 ? (
          <ul className="space-y-2 px-2.5 pt-3 pb-2 text-muted-foreground text-sm leading-snug">
            {notes.map((note) => (
              <li className="flex justify-between gap-3" key={note.label}>
                <span className="shrink-0">{note.label}</span>
                <span className="min-w-0 truncate text-right text-foreground">
                  {note.value}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

export { StatChip, type StatChipGroup, type StatChipNote, type StatChipProps };
