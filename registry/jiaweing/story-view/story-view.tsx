"use client";

import { Pause, Play, X } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

interface StorySlide {
  /** A stable id, used as the key */
  id: string;
  /** What the slide shows. It gets the whole stage, so fill it. */
  content: ReactNode;
  /** How long this slide stays, in milliseconds. Defaults to `duration`. */
  duration?: number;
}

interface StoryViewProps {
  slides: StorySlide[];
  /** How long each slide stays, in milliseconds */
  duration?: number;
  /** The slide it opens on */
  startIndex?: number;
  /** Start again from the first slide after the last one */
  loop?: boolean;
  /** Fill the parent box in place of the whole screen. The parent needs a size. */
  contained?: boolean;
  /** Called by the close button, by Escape, and after the last slide. The close button only shows when this is set. */
  onClose?: () => void;
  /** Called with the new index each time the slide changes */
  onIndexChange?: (index: number) => void;
  /** Shown top left under the bars, such as an avatar and a name */
  header?: ReactNode;
  /** Shown at the bottom, such as a caption */
  footer?: ReactNode;
  /** Labels for the controls, for other languages */
  labels?: Partial<
    Record<"story" | "previous" | "next" | "pause" | "play" | "close", string>
  >;
  /** Classes for the stage that holds the slides */
  className?: string;
}

const DEFAULT_LABELS = {
  story: "Story",
  previous: "Previous slide",
  next: "Next slide",
  pause: "Pause",
  play: "Play",
  close: "Close story",
};

/** A press longer than this is a hold to pause, not a tap to move */
const HOLD_MS = 250;
/** A frame longer than this means the tab was asleep, so it is not counted */
const MAX_FRAME_MS = 100;

const KEYFRAMES = `
@keyframes story-view-in {
  from { opacity: 0; transform: translateY(12px) scale(0.97); }
}
@keyframes story-view-fade {
  from { opacity: 0; }
}
.story-view-slide { animation: story-view-in 400ms ease-out; }
.story-view-cover { animation: story-view-fade 200ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  .story-view-slide, .story-view-cover { animation: none; }
}
`;

const chipClass =
  "inline-flex size-8 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-md transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-white";

function barState(position: number, index: number) {
  if (position < index) {
    return "done";
  }
  return position === index ? "active" : "todo";
}

function StoryStage({
  slides,
  duration = 5000,
  startIndex = 0,
  loop = false,
  contained = false,
  onClose,
  onIndexChange,
  header,
  footer,
  labels: labelsProp,
  className,
}: StoryViewProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const count = slides.length;
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, startIndex), Math.max(0, count - 1))
  );
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [ended, setEnded] = useState(false);
  const elapsed = useRef(0);
  const fill = useRef<HTMLDivElement | null>(null);
  const pressedAt = useRef<number | null>(null);
  const root = useRef<HTMLElement | null>(null);
  const pauseButton = useRef<HTMLButtonElement | null>(null);

  const slide: StorySlide | undefined = slides[Math.min(index, count - 1)];
  const slideDuration = slide?.duration ?? duration;
  const stopped = paused || held || ended || count === 0;

  const goTo = useCallback(
    (target: number) => {
      elapsed.current = 0;
      setEnded(false);
      setIndex(target);
      onIndexChange?.(target);
    },
    [onIndexChange]
  );

  /** Moves on. False when the story is over and nothing is left to play. */
  const next = useCallback(() => {
    if (index < count - 1) {
      goTo(index + 1);
      return true;
    }
    if (loop && count > 0) {
      goTo(0);
      return true;
    }
    setEnded(true);
    onClose?.();
    return false;
  }, [index, count, loop, goTo, onClose]);

  const previous = useCallback(() => {
    // On the first slide it starts that slide again
    goTo(Math.max(0, index - 1));
    if (fill.current) {
      fill.current.style.transform = "scaleX(0)";
    }
  }, [index, goTo]);

  // The clock. It only counts frames while the story plays, so a pause or a
  // hold picks up exactly where it stopped.
  useEffect(() => {
    if (stopped) {
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += Math.min(now - last, MAX_FRAME_MS);
      last = now;
      const ratio = Math.min(1, elapsed.current / slideDuration);
      if (fill.current) {
        fill.current.style.transform = `scaleX(${ratio})`;
      }
      if (ratio < 1 || next()) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stopped, slideDuration, next]);

  // Keys work anywhere when it covers the screen. Inside a box they only
  // work while focus is in the story, so the page keeps its own keys.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose?.();
      } else if (event.key === "ArrowRight") {
        next();
      } else if (event.key === "ArrowLeft") {
        previous();
      } else if (
        event.key === " " &&
        !(event.target instanceof HTMLButtonElement)
      ) {
        event.preventDefault();
        setPaused((value) => !value);
      }
    };
    const el = root.current;
    if (contained) {
      el?.addEventListener("keydown", onKey);
      return () => el?.removeEventListener("keydown", onKey);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [contained, next, previous, onClose]);

  // Over the whole screen it takes the focus, and hands it back on close
  useEffect(() => {
    if (contained) {
      return;
    }
    const before = document.activeElement;
    pauseButton.current?.focus();
    return () => {
      if (before instanceof HTMLElement) {
        before.focus();
      }
    };
  }, [contained]);

  const hold = {
    onPointerCancel: () => setHeld(false),
    onPointerDown: () => {
      pressedAt.current = Date.now();
      setHeld(true);
    },
    onPointerLeave: () => setHeld(false),
    onPointerUp: () => setHeld(false),
  };

  // A long press only paused the story, so its click does not move it
  const tap = (move: () => void) => () => {
    const start = pressedAt.current;
    pressedAt.current = null;
    if (start === null || Date.now() - start < HOLD_MS) {
      move();
    }
  };

  return (
    <section
      aria-label={labels.story}
      aria-modal={contained ? undefined : true}
      className={cn(
        "flex items-center justify-center bg-black",
        contained
          ? "relative h-full w-full"
          : "story-view-cover fixed inset-0 z-50"
      )}
      data-slot="story-view"
      ref={root}
      role={contained ? undefined : "dialog"}
    >
      <style>{KEYFRAMES}</style>
      <div
        className={cn(
          "relative h-full w-full select-none overflow-hidden bg-black text-white [-webkit-touch-callout:none]",
          !contained && "md:max-h-[90vh] md:max-w-xl md:rounded-3xl",
          className
        )}
        data-paused={stopped}
        data-slot="story-view-stage"
      >
        {slide ? (
          <div
            aria-live={stopped ? "polite" : "off"}
            className="story-view-slide absolute inset-0"
            data-slot="story-view-slide"
            key={slide.id}
          >
            {slide.content}
          </div>
        ) : null}

        {/* Tap zones: the left third goes back, the rest goes on. They are
            out of the tab order because the arrow keys do the same job. */}
        <div className="absolute inset-0 z-10 flex touch-manipulation">
          <button
            aria-label={labels.previous}
            className="h-full w-1/3 cursor-default outline-none"
            onClick={tap(previous)}
            tabIndex={-1}
            type="button"
            {...hold}
          />
          <button
            aria-label={labels.next}
            className="h-full w-2/3 cursor-default outline-none"
            onClick={tap(next)}
            tabIndex={-1}
            type="button"
            {...hold}
          />
        </div>

        {/* A soft shade so the bars read over a bright picture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-black/45 to-transparent"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 p-3">
          <div aria-hidden="true" className="flex gap-1">
            {slides.map((item, position) => {
              const state = barState(position, index);
              return (
                <div
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"
                  key={item.id}
                >
                  <div
                    className={cn(
                      "h-full origin-left rounded-full bg-white",
                      state === "done"
                        ? "[transform:scaleX(1)]"
                        : "[transform:scaleX(0)]"
                    )}
                    // A new key per state, so a bar never keeps an old fill
                    key={state}
                    ref={state === "active" ? fill : undefined}
                  />
                </div>
              );
            })}
          </div>
          <p className="sr-only">
            {count > 0 ? `${index + 1} / ${count}` : null}
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 text-sm">{header}</div>
            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
              <button
                aria-label={paused ? labels.play : labels.pause}
                className={chipClass}
                onClick={() => setPaused((value) => !value)}
                ref={pauseButton}
                type="button"
              >
                {paused ? (
                  <Play aria-hidden="true" className="size-4" />
                ) : (
                  <Pause aria-hidden="true" className="size-4" />
                )}
              </button>
              {onClose ? (
                <button
                  aria-label={labels.close}
                  className={chipClass}
                  onClick={onClose}
                  type="button"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {footer ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-4 text-white/60 text-xs">
            {footer}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/**
 * A stories viewer. Slides move on by themselves with progress bars on top.
 * Tap the left third to go back and the rest to go on, hold to pause. It
 * covers the screen, or fills its parent with `contained`.
 */
function StoryView(props: StoryViewProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (props.contained) {
    return <StoryStage {...props} />;
  }
  // On <body>, so no parent with a transform or a clip can trap it. It
  // waits for the browser because there is no body on the server.
  return mounted
    ? createPortal(<StoryStage {...props} />, document.body)
    : null;
}

export { type StorySlide, StoryView, type StoryViewProps };
