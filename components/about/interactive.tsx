"use client";

import { ArrowLeft, ArrowRight, Check, Copy, Pause, Play } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { type Belief, EMAIL, NORTH } from "@/components/about/data";
import { cue } from "@/components/site-sounds/cue";
import { cn } from "@/lib/utils";

const nf = new Intl.NumberFormat("en-GB");
const COUNT_MS = 1100;

/** A number that counts up the first time it scrolls into view. The server
    and screen readers get the final number; only the drawn digits run. */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || still || value < 2) {
      return;
    }
    let frame = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          return;
        }
        seen.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / COUNT_MS);
          // Fast at first, easing into the last few
          setShown(Math.round(value * (1 - (1 - t) ** 3)));
          if (t < 1) {
            frame = requestAnimationFrame(tick);
          }
        };
        setShown(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref}>
      <span className="sr-only">
        {prefix}
        {nf.format(value)}
        {suffix}
      </span>
      <span aria-hidden="true">
        {prefix}
        {nf.format(shown)}
        {suffix}
      </span>
    </span>
  );
}

/** Mission, vision and purpose: three words to pick from, one read at a time */
export function NorthStar() {
  const [active, setActive] = useState(NORTH[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  /** Arrow keys walk the three, as tabs do */
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      e.key
    ];
    if (!step) {
      return;
    }
    e.preventDefault();
    const next = (index + step + NORTH.length) % NORTH.length;
    setActive(NORTH[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-12">
      <div
        aria-label="Mission, vision and purpose"
        aria-orientation="vertical"
        className="ab-north-tabs flex flex-col items-start gap-2"
        role="tablist"
      >
        {NORTH.map((item, index) => (
          <button
            aria-controls={`north-${item.id}`}
            aria-selected={active === item.id}
            className="ab-north-tab"
            id={`north-tab-${item.id}`}
            key={item.id}
            onClick={() => setActive(item.id)}
            onKeyDown={(e) => onKeyDown(e, index)}
            ref={(el) => {
              tabs.current[index] = el;
            }}
            role="tab"
            tabIndex={active === item.id ? 0 : -1}
            type="button"
          >
            {item.name}
          </button>
        ))}
      </div>
      {/* All three share one cell, so the block is as tall as the longest
          and nothing below it jumps */}
      <div className="grid">
        {NORTH.map((item) => (
          <div
            aria-labelledby={`north-tab-${item.id}`}
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-300",
              active === item.id ? "opacity-100" : "invisible opacity-0"
            )}
            id={`north-${item.id}`}
            key={item.id}
            role="tabpanel"
            tabIndex={active === item.id ? 0 : -1}
          >
            <p className="font-bold text-2xl text-foreground leading-tight sm:text-3xl">
              {item.lead}
            </p>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Where a card sits in the pile, counted from the top */
function placeOf(index: number, top: number, count: number) {
  const place = (index - top + count) % count;
  return place < 3 ? String(place) : "away";
}

/** Things I believe, as a pile of cards: press the top one for the next */
export function BeliefDeck({ beliefs }: { beliefs: Belief[] }) {
  const [top, setTop] = useState(0);
  const count = beliefs.length;
  const go = (step: number) => setTop((now) => (now + step + count) % count);

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center md:gap-10">
      <div>
        <div className="ab-deck">
          {beliefs.map((belief, index) => {
            const onTop = index === top;
            return (
              <button
                aria-hidden={!onTop}
                className="ab-card"
                data-ink={belief.ink}
                data-place={placeOf(index, top, count)}
                key={belief.name}
                onClick={() => go(1)}
                tabIndex={onTop ? 0 : -1}
                type="button"
              >
                <span className="ab-hand text-xl">
                  No. {index + 1} of {count}
                </span>
                <span className="ab-display ab-card-name block leading-[1.05]">
                  {belief.name}
                </span>
                <span className="block font-medium text-base leading-relaxed sm:text-lg">
                  {belief.text}
                </span>
                <span className="sr-only">Press for the next card</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex items-center gap-2">
          <button
            aria-label="Previous card"
            className="ab-ghost"
            data-round=""
            onClick={() => go(-1)}
            type="button"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
          <button className="ab-ghost" onClick={() => go(1)} type="button">
            Next card
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
          <span className="ab-hand ml-2 text-muted-foreground text-xl">
            press the card
          </span>
        </div>
      </div>

      <ol className="space-y-1">
        {beliefs.map((belief, index) => (
          <li key={belief.name}>
            <button
              aria-current={index === top ? "true" : undefined}
              className={cn(
                "flex w-full items-baseline gap-3 rounded-xl px-3 py-2 text-left font-semibold transition-colors",
                index === top
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setTop(index)}
              type="button"
            >
              <span className="ab-hand w-5 shrink-0 text-lg">{index + 1}</span>
              {belief.name}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

const COPIED_MS = 1600;

/** The address, with a button that copies it */
export function CopyEmail() {
  // What the button says for a moment after a press
  const [said, setSaid] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    []
  );

  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      ok = false;
    }
    setSaid(ok ? "copied" : "failed");
    cue(ok ? "success" : "error", { emphasis: "subtle" });
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(
      () => setSaid(null),
      ok ? COPIED_MS : COPIED_MS * 2
    );
  };

  const words = {
    copied: "Copied",
    failed: `Couldn't copy, it's ${EMAIL}`,
  } as const;

  return (
    <button
      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ab-paper)] px-4 py-3 font-bold text-[var(--ab-ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
      onClick={copy}
      type="button"
    >
      {said === "copied" ? (
        <Check aria-hidden="true" className="size-4" />
      ) : (
        <Copy aria-hidden="true" className="size-4" />
      )}
      <span aria-live="polite">{said ? words[said] : "Copy address"}</span>
    </button>
  );
}

/** The moving band of roles, with a button that stops and starts it */
export function RoleBand({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="relative -mx-1 mt-12">
      <div className="ab-band" data-paused={paused || undefined}>
        <div className="ab-band-window">
          <div className="ab-band-run">{children}</div>
        </div>
      </div>
      <button
        aria-label={paused ? "Play the moving roles" : "Pause the moving roles"}
        aria-pressed={paused}
        className="ab-band-pause"
        onClick={() => setPaused((was) => !was)}
        type="button"
      >
        {paused ? (
          <Play aria-hidden="true" className="size-4" />
        ) : (
          <Pause aria-hidden="true" className="size-4" />
        )}
      </button>
    </div>
  );
}
