import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface StatRowItem {
  /** What the number counts, such as "visitors a month" */
  label: string;
  /** The number, already written the way it should read */
  value: ReactNode;
  /** A short line under the number, such as the period it covers */
  hint?: ReactNode;
}

type StatRowProps = Omit<ComponentProps<"div">, "children"> & {
  /** The numbers, in the order they read */
  items: readonly StatRowItem[];
  /** Bare numbers on the page, or each number on its own soft tile */
  variant?: "plain" | "tiles";
  /** The most numbers across when the row has the room. Narrow rows hold two. */
  columns?: 2 | 3 | 4;
};

// Written out in full so Tailwind finds every class. The steps follow the
// width of the row itself, not the screen, so it also works in a sidebar.
const COLUMNS: Record<2 | 3 | 4, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 @md:grid-cols-3",
  4: "grid-cols-2 @xl:grid-cols-4",
};

/**
 * A few numbers with a small label each, set out as a list of terms so a
 * screen reader pairs every number with what it counts.
 */
function StatRow({
  items,
  variant = "plain",
  columns = 4,
  className,
  ...props
}: StatRowProps) {
  const tiles = variant === "tiles";
  return (
    <div
      className={cn("@container w-full", className)}
      data-slot="stat-row"
      data-variant={variant}
      {...props}
    >
      <dl
        className={cn(
          "grid",
          COLUMNS[columns],
          tiles ? "gap-1.5" : "gap-x-6 gap-y-5"
        )}
      >
        {items.map((item) => (
          <div
            className={cn(
              "min-w-0",
              tiles && "rounded-2xl bg-muted/60 px-3 py-2.5"
            )}
            key={item.label}
          >
            <dt className="text-muted-foreground text-xs">{item.label}</dt>
            <dd
              className={cn(
                "mt-1 font-semibold text-foreground tabular-nums leading-none",
                tiles ? "text-xl" : "text-2xl"
              )}
            >
              {item.value}
              {item.hint ? (
                <span className="mt-1.5 block font-normal text-muted-foreground text-xs leading-snug">
                  {item.hint}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export { StatRow, type StatRowItem, type StatRowProps };
