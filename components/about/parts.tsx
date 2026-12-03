import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const STAR_PATH = "M50 0Q57 43 100 50Q57 57 50 100Q43 57 0 50Q43 43 50 0Z";

/** A four point star, the sparkle of the 2026 print, pinned over the art */
export function Star({
  className,
  fill,
  style,
}: {
  className?: string;
  fill: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn("ab-star", className)}
      style={{ fill, ...style }}
      viewBox="-6 -6 112 112"
    >
      <path d={STAR_PATH} />
    </svg>
  );
}

/** The same star set in a line of text */
export function Spark({
  className,
  fill,
}: {
  className?: string;
  fill: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn("shrink-0", className)}
      style={{ fill }}
      viewBox="0 0 100 100"
    >
      <path d={STAR_PATH} />
    </svg>
  );
}

/** A chapter of the page: its number in the margin hand, a title and a lede */
export function Section({
  id,
  index,
  title,
  lede,
  children,
}: {
  id: string;
  index: number;
  title: string;
  lede?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-24 scroll-mt-24 sm:mt-28" id={id}>
      <p className="ab-hand text-2xl text-muted-foreground">
        {String(index).padStart(2, "0")}
      </p>
      {/* Sized to the screen below sm, so a long word fits a 320px phone */}
      <h2 className="ab-display text-[clamp(1.6rem,9.2vw,2.25rem)] text-foreground leading-none sm:text-5xl">
        {title}
      </h2>
      {lede && (
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground leading-relaxed">
          {lede}
        </p>
      )}
      <div className="mt-8">{children}</div>
    </section>
  );
}

/** A small fact on a pill */
export function Chip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-full bg-background px-3 py-1 font-semibold text-foreground text-sm",
        className
      )}
    >
      {children}
    </span>
  );
}

export const TEXT_LINK =
  "font-semibold text-foreground underline decoration-[var(--ab-pink)] decoration-2 underline-offset-4 hover:decoration-foreground";
