"use client";

/* A book whose cover swings open on its spine and whose pages turn one at a
   time. Adapted from Vengeance UI's Interactive Book
   (https://www.vengenceui.com/components/interactive-book): the cover and
   page turns, their timings and easing, the stacked leaves, and turning by
   pressing a page or with the arrow keys all come from it.

   Changed for this site: it sizes itself to the space it has, and on a
   narrow screen it shows one page at a time, letting turned pages fall
   away. It takes any cover and any pages, can be sent to a page, and its
   paper and controls follow the site's theme. A page that wants its own
   controls turns ours off and drives the book through its handle. */

import { MotionConfig, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { useBookKeys } from "./use-book-keys";

const OPEN_S = 1.2;
const OPEN_EASE = [0.25, 0, 0, 1] as const;
const TURN_S = 0.6;
const TURN_EASE = [0.645, 0.045, 0.355, 1] as const;
/** Below this many pixels a side, two pages in view are too small to read */
const MIN_TWO_UP_PAGE = 300;
/** How far apart the leaves sit, so the browser always knows which is on top */
const LEAF_GAP = 0.4;

/** Pressing these turns no page */
const KEEP = "a,button,input,textarea,select,label,[data-book-keep]";

export interface BookHandle {
  /** Open the book at a page, counted from 0 in `pages` */
  showPage: (page: number) => void;
  close: () => void;
  next: () => void;
  prev: () => void;
}

/** Where the reader is, told to `onTurn` */
export interface BookPlace {
  open: boolean;
  /** The last page is in view, so there is nothing left to turn */
  atEnd: boolean;
  /** The pages in view, as indexes into `pages` */
  shown: number[];
}

export interface InteractiveBookProps {
  /** The front of the cover */
  cover: ReactNode;
  /** Every page in reading order. With two pages in view, the first one is
      printed on the inside of the front cover. */
  pages: ReactNode[];
  /** The inside of the back cover, after the last page */
  end?: ReactNode;
  /** What the book is, for screen readers */
  label: string;
  /** Under the closed book */
  openLabel?: string;
  /** A page's height over its width */
  aspect?: number;
  maxPageWidth?: number;
  /** A cap on a page's height, for a book that must fit the screen */
  maxPageHeight?: number;
  /** False hides the buttons under the book */
  controls?: boolean;
  /** False drops the button that shuts the book, for a book in a window
      that has its own close button */
  shuts?: boolean;
  /** Called when the book opens, turns or shuts. Keep it stable. */
  onTurn?: (place: BookPlace) => void;
  /** Put on every page and on the inside of both covers: the paper */
  pageClassName?: string;
  coverClassName?: string;
  className?: string;
  ref?: Ref<BookHandle>;
}

/** The pages in view at a place in the book, as indexes into `pages` */
function inView(at: number, twoUp: boolean, count: number) {
  if (at <= 0) {
    return [];
  }
  const shown = twoUp ? [2 * at - 2, 2 * at - 1] : [at - 1];
  return shown.filter((p) => p >= 0 && p < count);
}

/** The width the book has to open in */
function useWidth(box: React.RefObject<HTMLDivElement | null>) {
  const [room, setRoom] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) {
      return;
    }
    const measure = () => setRoom(el.clientWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [box]);
  return room;
}

/** Keep the same page in view when the book goes between one and two up */
function useKeepPage(
  twoUp: boolean,
  setAt: React.Dispatch<React.SetStateAction<number>>
) {
  const was = useRef(twoUp);
  useEffect(() => {
    if (was.current === twoUp) {
      return;
    }
    was.current = twoUp;
    setAt((now) => {
      if (now <= 0) {
        return now;
      }
      return twoUp ? Math.floor((now - 1) / 2) + 1 : 2 * now - 1;
    });
  }, [twoUp, setAt]);
}

/* With two pages in view the first page is on the inside of the cover and
   the rest go two to a leaf, front and back. One at a time, every page
   gets a leaf of its own. */
function bind(pages: ReactNode[], twoUp: boolean) {
  const inside = twoUp ? pages[0] : null;
  const rest = twoUp ? pages.slice(1) : pages;
  const leaves: { front: ReactNode; back: ReactNode }[] = [];
  for (let i = 0; i < rest.length; i += twoUp ? 2 : 1) {
    leaves.push({ front: rest[i], back: twoUp ? rest[i + 1] : null });
  }
  return { inside, leaves };
}

/** Where the reader is, for the line under the book */
function describe(at: number, shown: number[], count: number) {
  if (shown.length === 2) {
    return `Pages ${shown[0] + 1} and ${shown[1] + 1} of ${count}`;
  }
  if (shown.length === 1) {
    return `Page ${shown[0] + 1} of ${count}`;
  }
  return at > 0 ? "The end" : "Closed";
}

export function InteractiveBook({
  cover,
  pages,
  end,
  label,
  openLabel = "Open the book",
  aspect = 1.4,
  maxPageWidth = 420,
  maxPageHeight,
  controls = true,
  shuts = true,
  onTurn,
  pageClassName,
  coverClassName,
  className,
  ref,
}: InteractiveBookProps) {
  const box = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLElement>(null);
  const room = useWidth(box);
  // 0 is closed, 1 has the cover open, and every step after turns a leaf
  const [at, setAt] = useState(0);
  const [hover, setHover] = useState(false);

  const twoUp = room >= MIN_TWO_UP_PAGE * 2;
  useKeepPage(twoUp, setAt);

  const tallest = maxPageHeight ? maxPageHeight / aspect : maxPageWidth;
  const width = Math.floor(
    Math.min(maxPageWidth, tallest, twoUp ? room / 2 : room)
  );
  const height = Math.round(width * aspect);

  const { inside, leaves } = bind(pages, twoUp);
  const last = leaves.length + 1;
  const open = at > 0;

  const go = useCallback(
    (next: number) => setAt(Math.max(0, Math.min(last, next))),
    [last]
  );
  const prev = useCallback(() => go(at - 1), [at, go]);
  const next = useCallback(() => go(at + 1), [at, go]);

  useImperativeHandle(
    ref,
    () => ({
      showPage: (page) => {
        const p = Math.max(0, Math.min(pages.length - 1, page));
        go(twoUp ? Math.floor(p / 2) + 1 : p + 1);
      },
      close: () => go(0),
      next,
      prev,
    }),
    [go, next, prev, pages.length, twoUp]
  );

  useBookKeys(shelf, open, next, prev, go);

  /* A press on a page turns it, unless it was on something of its own.
     Each face says which way it turns; keyboards use the arrows and the
     buttons under the book instead. */
  const onPress = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest(KEEP)) {
      return;
    }
    const way = target.closest<HTMLElement>("[data-turn]")?.dataset.turn;
    const turns: Record<string, () => void> = {
      open: () => go(1),
      next,
      prev,
    };
    if (way) {
      turns[way]?.();
    }
  };

  const shown = inView(at, twoUp, pages.length);
  const where = describe(at, shown, pages.length);
  const shownKey = shown.join(" ");
  useEffect(() => {
    onTurn?.({
      open,
      atEnd: at >= last,
      shown: shownKey ? shownKey.split(" ").map(Number) : [],
    });
  }, [onTurn, open, at, last, shownKey]);
  let coverAngle = 0;
  if (open) {
    coverAngle = -180;
  } else if (hover) {
    coverAngle = -15;
  }

  const face =
    "absolute inset-0 h-full w-full overflow-hidden [backface-visibility:hidden]";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={label}
        aria-roledescription="book"
        className={cn("flex w-full flex-col items-center gap-5", className)}
        ref={shelf}
      >
        <div
          className="relative flex w-full justify-center [perspective:2000px]"
          ref={box}
          style={{ height: height || undefined }}
        >
          {width > 0 && (
            <motion.div
              animate={{ x: twoUp && open ? width / 2 : 0, width, height }}
              className="relative [transform-style:preserve-3d]"
              initial={false}
              onClick={onPress}
              transition={{ duration: OPEN_S, ease: OPEN_EASE }}
            >
              {/* The cover: its front, and the first page inside it */}
              <motion.div
                animate={{
                  rotateY: coverAngle,
                  z: open ? 0 : (leaves.length + 2) * LEAF_GAP,
                  opacity: !twoUp && open ? 0 : 1,
                }}
                className="absolute inset-0 h-full w-full origin-left [transform-style:preserve-3d]"
                initial={false}
                onHoverEnd={() => setHover(false)}
                onHoverStart={() => !open && setHover(true)}
                transition={{
                  rotateY: { duration: OPEN_S, ease: OPEN_EASE },
                  z: { duration: OPEN_S },
                  // One page at a time, the open cover swings off the side
                  // of a phone, so it is gone before it gets edge on, and
                  // shows again, shutting, only once it is back past it
                  opacity: open
                    ? { delay: 0.05, duration: 0.17 }
                    : { delay: 0.28, duration: 0.15 },
                }}
              >
                <div
                  className={cn(
                    face,
                    "cursor-pointer rounded-r-lg rounded-l-sm shadow-2xl",
                    coverClassName
                  )}
                  data-book-face="cover"
                  data-turn={open ? undefined : "open"}
                  style={{ transform: "translateZ(0.5px)" }}
                >
                  {cover}
                </div>
                <div
                  className={cn(
                    face,
                    "rounded-r-sm rounded-l-lg shadow-xl",
                    pageClassName
                  )}
                  data-book-face="inside"
                  data-turn="prev"
                  style={{ transform: "rotateY(180deg) translateZ(0.5px)" }}
                >
                  {inside}
                  <Fold side="left" />
                </div>
              </motion.div>

              {/* The leaves */}
              {leaves.map((leaf, i) => {
                const turned = at - 1 > i;
                return (
                  <motion.div
                    animate={{
                      rotateY: turned ? -180 : 0,
                      z: turned
                        ? (i + 1) * LEAF_GAP
                        : (leaves.length - i) * LEAF_GAP,
                      opacity: !twoUp && turned ? 0 : 1,
                    }}
                    className="absolute inset-0 h-full w-full origin-left [transform-style:preserve-3d]"
                    initial={false}
                    // biome-ignore lint/suspicious/noArrayIndexKey: leaves are fixed in place
                    key={i}
                    transition={{
                      rotateY: { duration: TURN_S, ease: TURN_EASE },
                      z: { duration: TURN_S },
                      // As with the cover: gone before it gets edge on, and
                      // back only once it has come round past it
                      opacity: turned
                        ? { delay: TURN_S * 0.2, duration: TURN_S * 0.26 }
                        : { delay: TURN_S * 0.5, duration: TURN_S * 0.2 },
                    }}
                  >
                    <div
                      className={cn(
                        face,
                        "cursor-pointer rounded-r-lg rounded-l-sm shadow-sm",
                        pageClassName
                      )}
                      data-book-face="leaf"
                      data-turn="next"
                      style={{ transform: "translateZ(0.5px)" }}
                    >
                      {leaf.front}
                      <Fold side="right" />
                    </div>
                    <div
                      className={cn(
                        face,
                        "cursor-pointer rounded-r-sm rounded-l-lg",
                        pageClassName
                      )}
                      data-book-face="leaf"
                      data-turn="prev"
                      style={{
                        transform: "rotateY(180deg) translateZ(0.5px)",
                      }}
                    >
                      {leaf.back}
                      <Fold side="left" />
                    </div>
                  </motion.div>
                );
              })}

              {/* The inside of the back cover, under every leaf */}
              <div
                className={cn(
                  face,
                  "rounded-r-lg rounded-l-sm shadow-xl",
                  pageClassName
                )}
                data-book-face="end"
                data-turn="prev"
                style={{ transform: "translateZ(-1px)" }}
              >
                {end}
                <Fold side="right" />
              </div>
            </motion.div>
          )}
        </div>

        <div
          className={cn(
            "items-center gap-2 text-sm",
            controls ? "flex" : "hidden"
          )}
          data-book-keep
        >
          {open ? (
            <>
              <Round label="Turn back a page" onClick={prev}>
                <ChevronLeft className="size-4" />
              </Round>
              <p
                aria-live="polite"
                className="min-w-36 text-center font-medium text-muted-foreground tabular-nums"
                data-slot="book-pager-label"
              >
                {where}
              </p>
              <Round disabled={at >= last} label="Turn the page" onClick={next}>
                <ChevronRight className="size-4" />
              </Round>
              {shuts && (
                <Round label="Close the book" onClick={() => go(0)}>
                  <X className="size-4" />
                </Round>
              )}
            </>
          ) : (
            <button
              className="rounded-full bg-muted px-4 py-2 font-medium text-foreground transition-colors hover:bg-muted/70"
              onClick={() => go(1)}
              type="button"
            >
              {openLabel}
            </button>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}

/** The shadow where a page runs into the spine */
function Fold({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-y-0 w-8 from-black/10 to-transparent mix-blend-multiply",
        side === "right"
          ? "left-0 bg-gradient-to-r"
          : "right-0 bg-gradient-to-l"
      )}
    />
  );
}

function Round({
  children,
  label,
  onClick,
  disabled,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-muted/70 disabled:opacity-40"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
