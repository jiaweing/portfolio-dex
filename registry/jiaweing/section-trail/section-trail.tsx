"use client";

import {
  type ComponentProps,
  type FocusEvent,
  type MouseEvent,
  type RefObject,
  useEffect,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface SectionTrailStop {
  /** The id of the section's element */
  id: string;
  /** What the section is called */
  label: string;
  /** A short lead-in set before the label, such as "Chapter 1" */
  kicker?: string;
}

type SectionTrailProps = Omit<ComponentProps<"nav">, "children"> & {
  /** The sections, in the order they come */
  stops: SectionTrailStop[];
  /** The scroll box the sections live in. Leave it out to follow the page. */
  container?: RefObject<HTMLElement | null>;
  /** The edge it sits on */
  side?: "left" | "right";
  /** Stay hidden until the first section reaches the middle of the view */
  hideBeforeFirst?: boolean;
  /** The rail's name for screen readers */
  label?: string;
};

/**
 * A small rail of markers on the edge of the screen. It shows which section
 * is in the middle of the view and jumps between them. With `container` it
 * follows a scroll box instead of the page, and sits on the edge of the
 * nearest `relative` parent.
 */
function SectionTrail({
  stops,
  container,
  side = "left",
  hideBeforeFirst = true,
  label = "Sections",
  className,
  onBlur,
  onFocus,
  ...props
}: SectionTrailProps) {
  const [active, setActive] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  // One string, so a new array with the same ids does not rebuild the observer
  const ids = stops.map((stop) => stop.id).join(" ");

  useEffect(() => {
    const root = container?.current ?? null;
    const sections = ids
      .split(" ")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      // A thin line across the middle of the view decides the section
      { root, rootMargin: "-50% 0px -50% 0px" }
    );
    for (const el of sections) {
      observer.observe(el);
    }
    // Above the first section there is nothing to point at
    const onScroll = () => {
      const first = sections[0];
      if (!first) {
        return;
      }
      const middle = root
        ? root.getBoundingClientRect().top + root.clientHeight / 2
        : window.innerHeight / 2;
      if (first.getBoundingClientRect().top > middle) {
        setActive(null);
      }
    };
    const scroller: EventTarget = root ?? window;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [ids, container]);

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const root = container?.current;
    const target = document.getElementById(id);
    // On the page the plain anchor does the work. In a box, scroll only the
    // box, so the page around it stays where it is.
    if (!(root && target)) {
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const top =
      root.scrollTop +
      target.getBoundingClientRect().top -
      root.getBoundingClientRect().top;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    root.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const focus = (event: FocusEvent<HTMLElement>) => {
    onFocus?.(event);
    setFocused(true);
  };

  const blur = (event: FocusEvent<HTMLElement>) => {
    onBlur?.(event);
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocused(false);
    }
  };

  const left = side === "left";
  // Keyboard focus brings it out too, so it can be reached before the first
  // section
  const shown = !hideBeforeFirst || active !== null || focused;
  const tuckedAway = left ? "-translate-x-3" : "translate-x-3";

  return (
    <nav
      aria-label={label}
      className={cn(
        "top-1/2 z-40 -translate-y-1/2 transition-[opacity,translate] duration-300 motion-reduce:transition-none",
        container ? "absolute" : "fixed",
        left ? "left-[18px]" : "right-[18px]",
        shown ? "opacity-100" : "pointer-events-none opacity-0",
        !shown && tuckedAway,
        className
      )}
      data-on={shown}
      data-slot="section-trail"
      onBlur={blur}
      onFocus={focus}
      {...props}
    >
      <ol className="grid gap-0.5">
        {stops.map((stop) => {
          const current = active === stop.id;
          return (
            <li key={stop.id}>
              <a
                aria-current={current ? "location" : undefined}
                className="group relative flex rounded-md p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={`#${stop.id}`}
                onClick={(event) => jump(event, stop.id)}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block size-[13px] rotate-45 border-[2.5px] border-foreground transition-[scale,background-color] duration-200 motion-reduce:transition-none",
                    current
                      ? "scale-[1.35] bg-[var(--trail-accent,var(--primary))]"
                      : "bg-background"
                  )}
                />
                {/* Out of the flow, so the hidden name never covers the page */}
                <span
                  className={cn(
                    "pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[7px] border-2 border-foreground bg-background px-[0.6em] py-[0.2em] font-bold text-[0.8rem] text-foreground opacity-0 shadow-[3px_3px_0_var(--foreground)] transition-[opacity,translate] duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none",
                    left
                      ? "left-full ml-1.5 -translate-x-1.5"
                      : "right-full mr-1.5 translate-x-1.5"
                  )}
                >
                  {stop.kicker ? (
                    <span className="opacity-60">{`${stop.kicker} `}</span>
                  ) : null}
                  {stop.label}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export { SectionTrail, type SectionTrailProps, type SectionTrailStop };
