"use client";

import { GripHorizontal, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type LiveWindowCorner =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

interface LiveWindowProps {
  /** What plays inside: an iframe, a video, an image, anything */
  children: ReactNode;
  /** Shown in the bar next to the grip */
  title?: ReactNode;
  /** Controls it from outside. Leave out and it keeps its own state. */
  open?: boolean;
  /** Whether it starts open when it keeps its own state */
  defaultOpen?: boolean;
  /** Called when the close button or Escape closes it */
  onOpenChange?: (open: boolean) => void;
  /** A box to float in and never leave. The box needs `position: relative`. Leave out to float over the whole screen. */
  constraintRef?: RefObject<HTMLElement | null>;
  /** An element to open next to: above it when there is room, below it when not */
  anchorRef?: RefObject<HTMLElement | null>;
  /** The corner it starts in when there is no anchor */
  corner?: LiveWindowCorner;
  /** Starting width in pixels */
  defaultWidth?: number;
  /** Smallest width in pixels */
  minWidth?: number;
  /** Largest width in pixels */
  maxWidth?: number;
  /** Width divided by height. It keeps this shape at every size. */
  aspectRatio?: number;
  /** Gap kept from the edges, in pixels */
  margin?: number;
  /** Shows the close button */
  showClose?: boolean;
  /** Labels for the controls, for other languages */
  labels?: Partial<Record<"player" | "move" | "resize" | "close", string>>;
  /** Reaches the window element, to tell a press inside from one outside */
  ref?: Ref<HTMLElement>;
  className?: string;
}

interface Box {
  x: number;
  y: number;
  width: number;
}

interface Size {
  width: number;
  height: number;
}

interface Limits {
  minWidth: number;
  maxWidth: number;
  margin: number;
  ratio: number;
}

type Mode = "move" | "resize";

const DEFAULT_LABELS = {
  player: "Floating player",
  move: "Move the player. Arrow keys move it too.",
  resize: "Resize the player. Arrow keys resize it too.",
  close: "Close the player",
};

/** Pixels per arrow key press */
const KEY_STEP = 16;

/** Pixels between the window and the element it opens next to */
const ANCHOR_GAP = 8;

const ARROWS: Record<string, { x: number; y: number } | undefined> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

const KEYFRAMES = `
@keyframes live-window-in {
  from { opacity: 0; scale: 0.96; }
}
.live-window { animation: live-window-in 180ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  .live-window { animation: none; }
}
`;

const handleClass =
  "opacity-0 outline-none transition-opacity duration-200 focus-within:opacity-100 group-hover/window:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100";

function clamp(value: number, low: number, high: number) {
  return Math.max(low, Math.min(value, high));
}

/** The nearest box that is the right shape, a legal size and fully inside */
function fit(box: Box, bounds: Size, limits: Limits): Box {
  const roomX = bounds.width - limits.margin * 2;
  const roomY = bounds.height - limits.margin * 2;
  const largest = Math.max(
    1,
    Math.min(limits.maxWidth, roomX, roomY * limits.ratio)
  );
  const smallest = Math.min(limits.minWidth, largest);
  const width = Math.round(clamp(box.width, smallest, largest));
  const height = width / limits.ratio;
  return {
    width,
    x: clamp(box.x, limits.margin, bounds.width - limits.margin - width),
    y: clamp(box.y, limits.margin, bounds.height - limits.margin - height),
  };
}

/** A box next to the anchor: above it when it fits there, else below it */
function besideAnchor(
  anchor: HTMLElement,
  origin: HTMLElement | null,
  width: number,
  limits: Limits
): Box {
  const rect = anchor.getBoundingClientRect();
  const from = origin?.getBoundingClientRect();
  const top = rect.top - (from?.top ?? 0);
  const above = top - ANCHOR_GAP - width / limits.ratio;
  return {
    width,
    x: rect.left - (from?.left ?? 0),
    y: above >= limits.margin ? above : top + rect.height + ANCHOR_GAP,
  };
}

/**
 * A small picture in picture window that floats over the page. Drag it by
 * the bar, resize it from the bottom right corner, close it. It keeps its
 * shape and never leaves the screen, or the box you give it.
 */
function LiveWindow({
  children,
  title,
  open,
  defaultOpen = true,
  onOpenChange,
  constraintRef,
  anchorRef,
  corner = "bottom-right",
  defaultWidth = 480,
  minWidth = 240,
  maxWidth = 960,
  aspectRatio = 16 / 9,
  margin = 16,
  showClose = true,
  labels: labelsProp,
  ref,
  className,
}: LiveWindowProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [selfOpen, setSelfOpen] = useState(defaultOpen);
  const isOpen = open ?? selfOpen;
  const [box, setBox] = useState<Box | null>(null);
  const [active, setActive] = useState(false);
  const drag = useRef<{ mode: Mode; x: number; y: number; box: Box } | null>(
    null
  );

  const limits = useMemo<Limits>(
    () => ({ minWidth, maxWidth, margin, ratio: aspectRatio }),
    [minWidth, maxWidth, margin, aspectRatio]
  );

  const getBounds = useCallback((): Size => {
    const el = constraintRef?.current ?? document.documentElement;
    return { width: el.clientWidth, height: el.clientHeight };
  }, [constraintRef]);

  // Place it once it opens, then keep it inside as the box changes size
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const origin = constraintRef?.current ?? null;
    const refit = () => {
      const bounds = getBounds();
      const anchor = anchorRef?.current;
      const sized = fit({ width: defaultWidth, x: 0, y: 0 }, bounds, limits);
      const start: Box = anchor
        ? besideAnchor(anchor, origin, sized.width, limits)
        : {
            width: defaultWidth,
            x: corner.endsWith("right") ? Number.POSITIVE_INFINITY : 0,
            y: corner.startsWith("bottom") ? Number.POSITIVE_INFINITY : 0,
          };
      setBox((current) => fit(current ?? start, bounds, limits));
    };
    refit();
    if (origin) {
      const observer = new ResizeObserver(refit);
      observer.observe(origin);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, [
    isOpen,
    corner,
    defaultWidth,
    getBounds,
    limits,
    constraintRef,
    anchorRef,
  ]);

  const close = () => {
    setSelfOpen(false);
    onOpenChange?.(false);
  };

  const place = (next: Box) => setBox(fit(next, getBounds(), limits));

  // Growing stops at the right and bottom edges, so the corner under the
  // pointer never pushes the window sideways
  const resize = (from: Box, width: number) => {
    const bounds = getBounds();
    const room = Math.min(
      bounds.width - margin - from.x,
      (bounds.height - margin - from.y) * aspectRatio
    );
    place({ ...from, width: Math.min(width, room) });
  };

  // The handle captures the pointer, so the drag carries on over an iframe
  const begin = (mode: Mode, event: PointerEvent<HTMLButtonElement>) => {
    if (!box || event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { mode, x: event.clientX, y: event.clientY, box };
    setActive(true);
  };

  const track = (event: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current;
    if (!start) {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (start.mode === "move") {
      place({ ...start.box, x: start.box.x + dx, y: start.box.y + dy });
    } else {
      resize(start.box, start.box.width + dx);
    }
  };

  const end = () => {
    drag.current = null;
    setActive(false);
  };

  const onKey = (mode: Mode, event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape" && showClose) {
      close();
      return;
    }
    const arrow = ARROWS[event.key];
    if (!(arrow && box)) {
      return;
    }
    event.preventDefault();
    if (mode === "move") {
      place({
        ...box,
        x: box.x + arrow.x * KEY_STEP,
        y: box.y + arrow.y * KEY_STEP,
      });
    } else {
      resize(box, box.width + (arrow.x + arrow.y) * KEY_STEP);
    }
  };

  if (!(isOpen && box)) {
    return null;
  }

  return (
    <section
      aria-label={typeof title === "string" ? title : labels.player}
      className={cn(
        "live-window group/window top-0 left-0 z-40 h-(--window-height) w-(--window-width) overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-lg ring-1 ring-foreground/10 [transform:translate3d(var(--window-x),var(--window-y),0)]",
        constraintRef ? "absolute" : "fixed",
        className
      )}
      data-active={active}
      data-slot="live-window"
      ref={ref}
      style={
        {
          "--window-width": `${box.width}px`,
          "--window-height": `${Math.round(box.width / aspectRatio)}px`,
          "--window-x": `${box.x}px`,
          "--window-y": `${box.y}px`,
        } as CSSProperties
      }
    >
      <style>{KEYFRAMES}</style>
      <div
        className={cn(
          "h-full w-full *:h-full *:w-full",
          active && "pointer-events-none"
        )}
        data-slot="live-window-content"
      >
        {children}
      </div>

      <div
        className={cn(
          "absolute inset-x-0 top-0 flex h-8 items-center bg-background/80 text-foreground backdrop-blur-sm",
          handleClass,
          active && "opacity-100"
        )}
        data-slot="live-window-bar"
      >
        <button
          aria-label={labels.move}
          className="flex h-full min-w-0 flex-1 cursor-grab touch-none select-none items-center gap-2 px-2.5 text-left outline-none focus-visible:bg-foreground/10 active:cursor-grabbing"
          onKeyDown={(event) => onKey("move", event)}
          onPointerCancel={end}
          onPointerDown={(event) => begin("move", event)}
          onPointerMove={track}
          onPointerUp={end}
          type="button"
        >
          <GripHorizontal
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
          {title ? (
            <span className="truncate font-medium text-xs">{title}</span>
          ) : null}
        </button>
        {showClose ? (
          <button
            aria-label={labels.close}
            className="flex size-8 shrink-0 items-center justify-center text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:bg-foreground/10 focus-visible:text-foreground"
            onClick={close}
            type="button"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        ) : null}
      </div>

      <button
        aria-label={labels.resize}
        className={cn(
          "absolute right-0 bottom-0 flex size-6 cursor-se-resize touch-none select-none items-end justify-end p-1 focus-visible:opacity-100",
          handleClass,
          active && "opacity-100"
        )}
        data-slot="live-window-resize"
        onKeyDown={(event) => onKey("resize", event)}
        onPointerCancel={end}
        onPointerDown={(event) => begin("resize", event)}
        onPointerMove={track}
        onPointerUp={end}
        type="button"
      >
        {/* White with a dark edge, so the corner mark shows on any picture */}
        <span
          aria-hidden="true"
          className="block size-2.5 rounded-br-sm border-white border-r-2 border-b-2 drop-shadow-[0_0_1px_rgb(0_0_0/0.9)]"
        />
      </button>
    </section>
  );
}

export { LiveWindow, type LiveWindowCorner, type LiveWindowProps };
