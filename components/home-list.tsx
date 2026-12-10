import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// The pieces the home page's plain lists share (writing, present,
// achievements, past): a quiet label over each list, and rows that run a
// dotted line from the name out to a value at the right end, the way a
// contents page does.

/** A list's label, small and muted, with an optional note at the right end */
export function HomeListHeading({
  title,
  extra,
  aside,
}: {
  title: string;
  /** Sits right after the label, such as the RSS link */
  extra?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4 text-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        <h3 className="font-medium">{title}</h3>
        {extra}
      </div>
      {aside}
    </div>
  );
}

/** How many entries a list holds, for the right end of its label */
export function HomeListCount({ count }: { count: number }) {
  return (
    <span className="text-muted-foreground tabular-nums">
      {count.toLocaleString("en")}
    </span>
  );
}

/** The dotted line from a row's name to its value at the right end */
export function Leader({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "h-0.5 min-w-4 flex-1 translate-y-px bg-[length:5px_2px] bg-[radial-gradient(circle,currentColor_0.8px,transparent_1.1px)] bg-repeat-x text-muted-foreground/45 transition-colors duration-150 group-hover:text-muted-foreground/80",
        className
      )}
    />
  );
}
