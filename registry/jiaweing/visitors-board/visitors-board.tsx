"use client";

import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface VisitorsBoardRow {
  /** What the number counts, such as "Pageviews" */
  label: string;
  /** The number, already written the way it should read */
  value: ReactNode;
}

type VisitorsBoardProps = Omit<ComponentProps<"div">, "title" | "ref"> & {
  /** The headline number, already written the way it should read */
  value: ReactNode;
  /** The rows of the scoreboard beside the big number */
  rows: readonly VisitorsBoardRow[];
  /** Small line over the big number */
  kicker?: ReactNode;
  /** One sentence under the big number that says what it means */
  note?: ReactNode;
  /** Small print: the period counted and who counted it */
  caption?: ReactNode;
  /** Heading of the scoreboard */
  title?: ReactNode;
  /** CSS colour of the offset shadow behind the big number */
  accent?: string;
  /** Slide the two halves in when the board scrolls into view */
  animate?: boolean;
  /** Anything to show under the rows, such as the most read page */
  children?: ReactNode;
};

const STYLES = `
.jw-vboard-rise {
  transition:
    opacity 600ms ease calc(var(--jw-vboard-i, 0) * 120ms),
    translate 700ms cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--jw-vboard-i, 0) * 120ms);
}
.jw-vboard[data-in="false"] .jw-vboard-rise {
  opacity: 0;
  translate: 0 18px;
}
.jw-vboard-lead {
  display: flex;
  flex: 1;
  gap: 12px;
  align-items: baseline;
  min-width: 0;
}
/* The dotted leader is painted, not a border, so it keeps round dots at any
   width and takes the text colour */
.jw-vboard-lead::after {
  content: "";
  flex: 1;
  min-width: 20px;
  height: 3px;
  translate: 0 -5px;
  background: radial-gradient(circle, currentColor 1.2px, transparent 1.5px)
    left center / 8px 3px repeat-x;
  opacity: 0.4;
}
@media (prefers-reduced-motion: reduce) {
  .jw-vboard .jw-vboard-rise {
    opacity: 1 !important;
    translate: none !important;
    transition: none;
  }
}
`;

/**
 * One big number on a card with a sentence under it, beside a scoreboard of
 * smaller numbers on dotted leaders. The two sit side by side when the board
 * has the room and stack when it does not.
 */
function VisitorsBoard({
  value,
  rows,
  kicker,
  note,
  caption,
  title,
  accent = "color-mix(in oklab, var(--primary) 35%, transparent)",
  animate = true,
  className,
  children,
  ...props
}: VisitorsBoardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!(animate && el)) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <div
      className={cn("jw-vboard @container w-full", className)}
      data-in={animate ? seen : "static"}
      data-slot="visitors-board"
      ref={ref}
      {...props}
    >
      <style>{STYLES}</style>
      <div className="grid @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-start gap-6">
        <div className="jw-vboard-rise rounded-3xl bg-card px-6 py-5 text-card-foreground shadow-sm ring-1 ring-foreground/5">
          {kicker ? (
            <p className="font-semibold text-muted-foreground text-xs uppercase tracking-widest">
              {kicker}
            </p>
          ) : null}
          <p
            className="mt-2 mb-3 font-bold text-[clamp(3.6rem,20cqi,6.8rem)] tabular-nums leading-none tracking-tight [text-shadow:0.05em_0.05em_0_var(--jw-vboard-accent)]"
            style={{ "--jw-vboard-accent": accent } as CSSProperties}
          >
            {value}
          </p>
          {note ? (
            <p className="text-balance font-medium text-lg leading-snug">
              {note}
            </p>
          ) : null}
          {caption ? (
            <p className="mt-4 font-semibold text-muted-foreground text-sm">
              {caption}
            </p>
          ) : null}
        </div>

        <div
          className="jw-vboard-rise"
          style={{ "--jw-vboard-i": 1 } as CSSProperties}
        >
          {title ? (
            <p className="mb-3.5 font-bold text-2xl leading-tight">{title}</p>
          ) : null}
          <dl className="grid gap-1.5">
            {rows.map((row) => (
              <div className="flex items-baseline gap-3" key={row.label}>
                <dt className="jw-vboard-lead font-bold">{row.label}</dt>
                <dd className="font-bold @2xl:text-3xl text-2xl tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          {children ? <div className="mt-4">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}

export { VisitorsBoard, type VisitorsBoardProps, type VisitorsBoardRow };
