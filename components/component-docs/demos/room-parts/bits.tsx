"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Shared parts of the room-part previews: a frame that fills the whole
   preview box, and rows of option chips. */

/** Cancels the preview's padding, so a scene runs to its edges. `night`
    reads everything inside in the dark theme, whatever the page is in. */
export function Bleed({
  night = false,
  className,
  style,
  children,
}: {
  night?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative -m-6 w-[calc(100%+3rem)] self-stretch overflow-hidden sm:-m-10 sm:w-[calc(100%+5rem)]",
        night && "dark text-foreground",
        className
      )}
      style={style}
    >
      {children}
    </div>
  );
}

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

/** One choice out of a few, as a row of chips */
export function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  /** Read out by screen readers */
  label: string;
  options: readonly ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset brings a legend and default styles; this is a plain labelled group
    <div
      aria-label={label}
      className={cn("flex flex-wrap gap-1.5", className)}
      role="group"
    >
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className={cn(
            "min-h-8 cursor-pointer rounded-full px-3 py-1.5 font-semibold text-xs leading-none transition-colors",
            option.value === value
              ? "bg-foreground text-background"
              : "bg-foreground/10 text-foreground/75 hover:bg-foreground/20 hover:text-foreground"
          )}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** A small heading over a row of chips */
export function Field({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="font-bold text-[0.7rem] text-foreground/55 uppercase leading-none tracking-[0.14em]">
        {title}
      </p>
      {children}
    </div>
  );
}

/** A round patch of spot ink behind a model */
export function Disc({ color }: { color: string }) {
  return (
    <div
      aria-hidden
      className="absolute top-1/2 left-1/2 aspect-square h-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-500"
      style={{ background: color }}
    />
  );
}
