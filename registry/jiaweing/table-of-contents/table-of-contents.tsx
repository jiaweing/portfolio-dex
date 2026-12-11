"use client";

import {
  type ComponentProps,
  type MouseEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface TocHeading {
  /** The id of the heading element on the page */
  id: string;
  /** The text shown in the list */
  text: string;
  /** 1 is the top level, 3 the deepest */
  level: 1 | 2 | 3;
}

type TableOfContentsProps = Omit<ComponentProps<"nav">, "children"> & {
  /** The headings to list. Leave out to read them from the page. */
  headings?: TocHeading[];
  /** The scroll box that holds the headings. Leave out when the page scrolls. */
  container?: RefObject<HTMLElement | null>;
  /** Which elements count as headings when they are read from the page */
  selector?: string;
  /** Show only the tick lines until the list is hovered or focused */
  collapsed?: boolean;
  /** The side the tick lines sit on */
  side?: "left" | "right";
  /** Pixels kept free above a heading, for example under a sticky header */
  offset?: number;
  /** Put the heading id in the address bar after a click */
  updateHash?: boolean;
  /** Called with the heading id after a click, for example to close a drawer */
  onItemClick?: (id: string) => void;
  /** Name of the list for screen readers */
  label?: string;
};

const HEADING_TAG = /^H([1-6])$/;
const TICK_WIDTH: Record<TocHeading["level"], number> = { 1: 24, 2: 16, 3: 8 };
const INDENT: Record<TocHeading["level"], number> = { 1: 0, 2: 12, 3: 24 };
/** Room for the tick line beside the text */
const GUTTER = 32;
/** How long a click holds the highlight while the smooth scroll runs */
const CLICK_HOLD_MS = 900;

function toLevel(depth: number): TocHeading["level"] {
  if (depth <= 1) {
    return 1;
  }
  return depth === 2 ? 2 : 3;
}

/** Headings with an id and some text, with the shallowest one as level 1 */
function readHeadings(root: ParentNode, selector: string): TocHeading[] {
  const found: { id: string; text: string; depth: number }[] = [];
  for (const el of Array.from(root.querySelectorAll<HTMLElement>(selector))) {
    const text = el.textContent?.trim() ?? "";
    if (el.id && text) {
      const depth = HEADING_TAG.exec(el.tagName)?.[1] ?? "1";
      found.push({ id: el.id, text, depth: Number.parseInt(depth, 10) });
    }
  }
  const top = Math.min(...found.map((heading) => heading.depth));
  return found.map((heading) => ({
    id: heading.id,
    text: heading.text,
    level: toLevel(heading.depth - top + 1),
  }));
}

/**
 * A table of contents that follows the heading in view. Pass the headings,
 * or let it read them from the page or from a scroll box. A click scrolls
 * smoothly to the heading.
 */
function TableOfContents({
  headings,
  container,
  selector = "h1[id], h2[id], h3[id]",
  collapsed = false,
  side = "right",
  offset = 96,
  updateHash = true,
  onItemClick,
  label = "Table of contents",
  className,
  ...props
}: TableOfContentsProps) {
  const [found, setFound] = useState<TocHeading[]>([]);
  const [activeId, setActiveId] = useState("");
  // Until this time a click decides the highlight, not the scroll position
  const holdUntil = useRef(0);

  const provided = headings !== undefined;
  useEffect(() => {
    if (provided) {
      return;
    }
    setFound(readHeadings(container?.current ?? document, selector));
  }, [provided, container, selector]);

  const list = headings ?? found;
  // A string, so a new array with the same headings does not restart the effect
  const idKey = list.map((heading) => heading.id).join("\n");

  useEffect(() => {
    const ids = idKey ? idKey.split("\n") : [];
    if (ids.length === 0) {
      return;
    }
    const box = container?.current ?? null;
    let frame = 0;

    const measure = () => {
      frame = 0;
      if (performance.now() < holdUntil.current) {
        return;
      }
      const boxTop = box ? box.getBoundingClientRect().top : 0;
      // The last heading that has reached the top line is the one being read
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - boxTop <= offset + 4) {
          current = id;
        }
      }
      // At the very end the last headings can never reach the top line
      const scrolled = box ? box.scrollTop : window.scrollY;
      const furthest = box
        ? box.scrollHeight - box.clientHeight
        : document.documentElement.scrollHeight - window.innerHeight;
      if (furthest > 0 && scrolled >= furthest - 2) {
        current = ids[ids.length - 1] ?? current;
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(measure);
      }
    };

    const target = box ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    measure();
    return () => {
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [idKey, container, offset]);

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    // Modified clicks keep their usual meaning, such as a new tab
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const box = container?.current ?? null;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
      const top = el.getBoundingClientRect().top;
      if (box) {
        box.scrollTo({
          top: box.scrollTop + top - box.getBoundingClientRect().top - offset,
          behavior,
        });
      } else {
        window.scrollTo({ top: window.scrollY + top - offset, behavior });
      }
      holdUntil.current = performance.now() + CLICK_HOLD_MS;
      setActiveId(id);
      if (updateHash) {
        window.history.replaceState(null, "", `#${id}`);
      }
      // A key press also moves focus to the heading, as a plain anchor does
      if (event.detail === 0) {
        if (!el.hasAttribute("tabindex")) {
          el.setAttribute("tabindex", "-1");
        }
        el.focus({ preventScroll: true });
      }
    }
    onItemClick?.(id);
  };

  if (list.length === 0) {
    return null;
  }

  const right = side === "right";

  return (
    <nav
      aria-label={label}
      className={cn("group/toc max-h-[75vh] w-full overflow-y-auto", className)}
      data-slot="table-of-contents"
      {...props}
    >
      <ul className="flex flex-col gap-1">
        {list.map((heading) => {
          const active = heading.id === activeId;
          return (
            <li key={heading.id}>
              <a
                aria-current={active ? "location" : undefined}
                className="relative flex min-h-5 w-full flex-col justify-start rounded-sm focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
                href={`#${heading.id}`}
                onClick={(event) => go(event, heading.id)}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-2.5 h-0.5 -translate-y-1/2 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                    right ? "right-0" : "left-0",
                    active
                      ? "bg-foreground"
                      : "bg-muted-foreground/30 dark:bg-muted-foreground/50"
                  )}
                  style={{ width: TICK_WIDTH[heading.level] }}
                />
                {/* The row grows from nothing, so a closed list is only ticks.
                    Touch screens cannot hover, so there it stays open. */}
                <span
                  className={cn(
                    "grid w-full transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none",
                    collapsed
                      ? "grid-rows-[0fr] delay-200 group-focus-within/toc:grid-rows-[1fr] group-focus-within/toc:delay-0 group-hover/toc:grid-rows-[1fr] group-hover/toc:delay-0 [@media(hover:none)]:grid-rows-[1fr]"
                      : "grid-rows-[1fr]"
                  )}
                >
                  <span className="block overflow-hidden">
                    <span className="flex min-h-5 flex-col justify-center">
                      <span
                        className={cn(
                          "block w-full py-0.5 text-left font-medium text-sm transition-all duration-200 ease-in-out motion-reduce:transition-none",
                          active ? "text-foreground" : "text-muted-foreground",
                          collapsed &&
                            "opacity-0 group-focus-within/toc:translate-x-0 group-focus-within/toc:opacity-100 group-focus-within/toc:delay-150 group-focus-within/toc:duration-300 group-hover/toc:translate-x-0 group-hover/toc:opacity-100 group-hover/toc:delay-150 group-hover/toc:duration-300 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100",
                          collapsed &&
                            (right ? "-translate-x-4" : "translate-x-4")
                        )}
                        style={
                          right
                            ? {
                                paddingLeft: INDENT[heading.level],
                                paddingRight: GUTTER,
                              }
                            : { paddingLeft: GUTTER + INDENT[heading.level] }
                        }
                      >
                        {heading.text}
                      </span>
                    </span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export { TableOfContents, type TableOfContentsProps, type TocHeading };
