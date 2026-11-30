"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";
import { nf } from "@/lib/format";
import { easeOutQuart } from "@/lib/math";
import { useCountUp, useSeen } from "./hooks";
import { ShareButton } from "./share/share-button";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Rises in once when it scrolls into view */
export function Rise({
  children,
  className = "",
  delay = 0,
  style,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  style?: CSSProperties;
  /** A list item, when it sits in a list */
  as?: "div" | "li";
}) {
  const [ref, seen] = useSeen<HTMLDivElement & HTMLLIElement>(0.15);
  const vars: Vars = { ...style, "--delay": `${delay}ms` };
  const Tag = as;
  return (
    <Tag
      className={`u26-rise ${className}`}
      data-in={seen}
      ref={ref}
      style={vars}
    >
      {children}
    </Tag>
  );
}

/**
 * Leans toward the pointer. Sets --rx and --ry (degrees) for the lean, and
 * --mx and --my (0 to 1) so foil inside can move its sheen.
 */
export function Tilt({
  children,
  className = "",
  max = 9,
  style,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") {
      return;
    }
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", ((x - 0.5) * 2 * max).toFixed(2));
    el.style.setProperty("--ry", ((0.5 - y) * 2 * max).toFixed(2));
    el.style.setProperty("--mx", x.toFixed(3));
    el.style.setProperty("--my", y.toFixed(3));
  };
  const leave = () => {
    const el = ref.current;
    if (!el) {
      return;
    }
    for (const name of ["--rx", "--ry", "--mx", "--my"]) {
      el.style.removeProperty(name);
    }
  };
  return (
    <div
      className={`u26-tilt ${className}`}
      onPointerLeave={leave}
      onPointerMove={move}
      ref={ref}
      style={style}
    >
      {children}
    </div>
  );
}

/** Counts up from zero the first time it scrolls into view */
export function CountUp({
  to,
  className,
  duration = 1600,
  suffix = "",
}: {
  to: number;
  className?: string;
  duration?: number;
  suffix?: string;
}) {
  const [ref, seen] = useSeen<HTMLSpanElement>(0.4);
  // Fast at first, then it settles
  const [value] = useCountUp(to, seen, duration, easeOutQuart);
  return (
    <span className={className} ref={ref}>
      <span className="sr-only">
        {nf.format(to)}
        {suffix}
      </span>
      <span aria-hidden="true">
        {nf.format(value)}
        {suffix}
      </span>
    </span>
  );
}

/** How a number moved since 2025: "3.0x vs 2025", "+25 since 2025", or
    "New in 2026" when there was nothing to compare with */
export function growth(now: number, then: number, mode: "times" | "plus") {
  if (then <= 0) {
    return "New in 2026";
  }
  if (mode === "plus") {
    return `${now >= then ? "+" : ""}${nf.format(now - then)} since 2025`;
  }
  const times = now / then;
  return `${times >= 10 ? Math.round(times) : times.toFixed(1)}x vs 2025`;
}

/** A small stamped chip with the change since 2025 */
export function Delta({
  now,
  then,
  mode = "times",
  className = "",
}: {
  now: number;
  then: number;
  mode?: "times" | "plus";
  className?: string;
}) {
  return (
    <span
      className={`u26-delta ${then <= 0 ? "u26-delta--new" : ""} ${className}`}
    >
      {growth(now, then, mode)}
    </span>
  );
}

/** One row of a scoreboard */
export interface BoardRow {
  label: string;
  value: string;
  /** This year's figure and 2025's, for a chip with the change */
  was?: [number, number];
  /** Small counts read better as "+16" than as "1.1x" */
  plus?: boolean;
  /** The value is a word, not a number */
  word?: boolean;
}

/** A scoreboard: a title over rows of label, dotted leader and value, with
    anything else the chapter adds underneath */
export function Scoreboard({
  title,
  rows,
  children,
}: {
  title: string;
  rows: BoardRow[];
  children?: ReactNode;
}) {
  return (
    <Rise className="u26-board">
      <p className="u26-display u26-board-title">{title}</p>
      <dl>
        {rows.map((row) => (
          <div className="u26-board-row" key={row.label}>
            <dt>
              {row.label}
              {row.was ? (
                <Delta
                  mode={row.plus ? "plus" : "times"}
                  now={row.was[0]}
                  then={row.was[1]}
                />
              ) : null}
            </dt>
            <i aria-hidden="true" />
            <dd className={row.word ? "u26-board-word" : "u26-num"}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </Rise>
  );
}

/** A strip of words sliding sideways for ever */
export function Ticker({
  words,
  tape,
  duration = 38,
  className = "",
}: {
  words: string[];
  tape?: string;
  duration?: number;
  className?: string;
}) {
  const vars: Vars = { "--dur": `${duration}s` };
  if (tape) {
    vars["--tape"] = tape;
  }
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden} className="u26-ticker-row">
      {words.map((word, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed list
        <span className="contents" key={i}>
          <span>{word}</span>
          <i />
        </span>
      ))}
    </div>
  );
  return (
    <div className={`u26-ticker ${className}`} style={vars}>
      {row(false)}
      {row(true)}
      {row(true)}
    </div>
  );
}

/** The button into the 3D room, as the hero and the finale print it */
export function EnterRoom() {
  return (
    <a className="u26-btn u26-btn--room" href="#room">
      <span aria-hidden="true" className="u26-btn-gem" />
      Enter my room
    </a>
  );
}

/** The heading every chapter opens with */
export function ChapterHead({
  day,
  title,
  children,
  center = false,
  id,
  share,
}: {
  day: string;
  title: ReactNode;
  children?: ReactNode;
  center?: boolean;
  id: string;
  /** The chapter's share card (share-config), for a Share chip by the tag */
  share?: string;
}) {
  return (
    <Rise
      className={`u26-chapter-head ${center ? "u26-chapter-head--center" : ""}`}
    >
      {share ? (
        <div className="u26-chapter-tags">
          <span className="u26-tag">{day}</span>
          <ShareButton slug={share} />
        </div>
      ) : (
        <span className="u26-tag">{day}</span>
      )}
      <h2 className="u26-display u26-chapter-title" id={id}>
        {title}
      </h2>
      {children ? <p className="u26-chapter-lede">{children}</p> : null}
    </Rise>
  );
}

export type { Vars };
