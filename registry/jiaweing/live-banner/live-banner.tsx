"use client";

import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";
import {
  LiveWindow,
  type LiveWindowProps,
} from "@/registry/jiaweing/live-banner/live-window";

type LiveTone = "green" | "red";

type LiveStart = string | number | Date | null;

const TONES: Record<LiveTone, { ping: string; dot: string; text: string }> = {
  green: {
    ping: "bg-green-400",
    dot: "bg-green-500",
    text: "text-green-600 dark:text-green-500",
  },
  red: {
    ping: "bg-red-400",
    dot: "bg-red-500",
    text: "text-red-600 dark:text-red-500",
  },
};

const MINUTE = 60_000;

const DEFAULT_FLOAT_LABELS = {
  live: "Watch the live stream",
  offline: "Watch the latest replay",
};

/** Whole minutes as "47m", or "1h 5m" from an hour up */
function formatDuration(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / MINUTE));
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

/**
 * How long a stream has run, as "47m" or "1h 5m", kept fresh each minute.
 * It is empty on the server and until the page has loaded, since the clock
 * there and the clock here can differ.
 */
function useLiveDuration(startedAt?: LiveStart) {
  const [label, setLabel] = useState("");
  // A Date made new on every render would restart the timer each time, so
  // the effect follows the moment itself
  const known = startedAt !== null && startedAt !== undefined;
  const startMs = known ? new Date(startedAt).getTime() : Number.NaN;

  useEffect(() => {
    if (Number.isNaN(startMs)) {
      setLabel("");
      return;
    }
    const update = () => setLabel(formatDuration(Date.now() - startMs));
    update();
    const id = setInterval(update, MINUTE);
    return () => clearInterval(id);
  }, [startMs]);

  return label;
}

/** The pulsing dot that says something is live */
function LiveDot({
  tone = "green",
  className,
}: {
  /** Colour of the dot */
  tone?: LiveTone;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative flex size-2.5 shrink-0", className)}
      data-slot="live-dot"
    >
      <span
        className={cn(
          "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none",
          TONES[tone].ping
        )}
      />
      <span
        className={cn(
          "relative inline-flex h-full w-full rounded-full",
          TONES[tone].dot
        )}
      />
    </span>
  );
}

interface LiveBannerProps {
  /** Whether the stream is on now. The banner renders nothing when it is not. */
  live: boolean;
  /** When the stream began. With it the text reads "Live for 47m". */
  startedAt?: LiveStart;
  /** The player: an iframe, a video or an image. It fills the frame. */
  children?: ReactNode;
  /** Width divided by height of the player frame */
  aspectRatio?: number;
  /** Text shown when there is no start time */
  label?: string;
  /** Builds the text from the running time, such as "47m" or "1h 5m" */
  formatLabel?: (duration: string) => string;
  /** Colour of the dot and the text */
  tone?: LiveTone;
  className?: string;
}

const defaultFormat = (duration: string) => `Live for ${duration}`;

/**
 * A "live now" line with a pulsing dot over a frame for the player. It
 * makes no network calls: you tell it whether the stream is on and pass the
 * embed yourself.
 */
function LiveBanner({
  live,
  startedAt,
  children,
  aspectRatio = 16 / 9,
  label = "Live now",
  formatLabel = defaultFormat,
  tone = "green",
  className,
}: LiveBannerProps) {
  const duration = useLiveDuration(live ? startedAt : null);

  if (!live) {
    return null;
  }

  return (
    <div
      className={cn("flex w-full flex-col gap-3", className)}
      data-slot="live-banner"
    >
      <p
        className={cn(
          "flex items-center gap-2 font-semibold text-sm",
          TONES[tone].text
        )}
      >
        <LiveDot tone={tone} />
        {duration ? formatLabel(duration) : label}
      </p>
      {children ? (
        <div
          className="relative aspect-(--player-ratio) w-full overflow-hidden rounded-lg bg-muted *:absolute *:inset-0 *:h-full *:w-full"
          data-slot="live-banner-player"
          style={{ "--player-ratio": aspectRatio } as CSSProperties}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

interface LiveFloatProps
  extends Pick<
    LiveWindowProps,
    "aspectRatio" | "defaultWidth" | "minWidth" | "maxWidth" | "margin"
  > {
  /** Whether the stream is on now. Adds the pulsing dot to the button. */
  live: boolean;
  /** What the round button shows: an avatar, a logo or an icon */
  trigger: ReactNode;
  /** The player. It is mounted only while the window is open, so nothing loads before that. */
  children: ReactNode;
  /** When the stream began. The running time joins the hover title. */
  startedAt?: LiveStart;
  /** Shown in the bar of the window */
  title?: ReactNode;
  /** Controls whether the window is open. Leave out and it keeps its own state. */
  open?: boolean;
  /** Whether the window starts open when it keeps its own state */
  defaultOpen?: boolean;
  /** Called when the window opens or closes */
  onOpenChange?: (open: boolean) => void;
  /** A box the button and the window stay inside. The box needs `position: relative`. Leave out to float over the whole screen. */
  constraintRef?: RefObject<HTMLElement | null>;
  /** Closes the window on a press anywhere outside it */
  closeOnOutsidePress?: boolean;
  /** Names for the button when live and when not, for other languages */
  labels?: Partial<Record<"live" | "offline", string>>;
  /** Colour of the dot */
  tone?: LiveTone;
  /** Classes for the round button, such as where it sits */
  className?: string;
}

/**
 * A round button that sits in a corner, pulses while the stream is live,
 * and opens the player in a small window that can be dragged and resized.
 */
function LiveFloat({
  live,
  trigger,
  children,
  startedAt,
  title,
  open,
  defaultOpen = false,
  onOpenChange,
  constraintRef,
  closeOnOutsidePress = true,
  labels: labelsProp,
  tone = "green",
  className,
  ...size
}: LiveFloatProps) {
  const labels = { ...DEFAULT_FLOAT_LABELS, ...labelsProp };
  const [selfOpen, setSelfOpen] = useState(defaultOpen);
  const isOpen = open ?? selfOpen;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const windowRef = useRef<HTMLElement | null>(null);
  const duration = useLiveDuration(live ? startedAt : null);

  const name = live ? labels.live : labels.offline;

  // Kept in a ref so a new function from the parent on each render does
  // not take the outside press listener off and on again
  const notify = useRef(onOpenChange);
  useEffect(() => {
    notify.current = onOpenChange;
  }, [onOpenChange]);

  const setOpen = (next: boolean) => {
    setSelfOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!(isOpen && closeOnOutsidePress)) {
      return;
    }
    const onPress = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      const inside =
        windowRef.current?.contains(target) ||
        triggerRef.current?.contains(target);
      if (!inside) {
        setSelfOpen(false);
        notify.current?.(false);
      }
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, [isOpen, closeOnOutsidePress]);

  return (
    <>
      <button
        aria-expanded={isOpen}
        aria-label={name}
        className={cn(
          "bottom-4 left-4 z-40 size-11 cursor-pointer rounded-full shadow-md outline-none ring-1 ring-foreground/10 transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none",
          constraintRef ? "absolute" : "fixed",
          className
        )}
        data-live={live}
        data-slot="live-float"
        onClick={() => setOpen(!isOpen)}
        ref={triggerRef}
        title={live && duration ? `${name} · ${duration}` : name}
        type="button"
      >
        <span className="block h-full w-full overflow-hidden rounded-full bg-muted *:h-full *:w-full *:object-cover">
          {trigger}
        </span>
        {live ? (
          <LiveDot
            className="absolute -top-0.5 -right-0.5 size-3 rounded-full ring-2 ring-background"
            tone={tone}
          />
        ) : null}
      </button>
      <LiveWindow
        {...size}
        anchorRef={triggerRef}
        constraintRef={constraintRef}
        onOpenChange={(next) => {
          setOpen(next);
          // The window is gone, so focus goes back to the button it came from
          if (!next) {
            triggerRef.current?.focus();
          }
        }}
        open={isOpen}
        ref={windowRef}
        title={title}
      >
        {children}
      </LiveWindow>
    </>
  );
}

export {
  LiveBanner,
  type LiveBannerProps,
  LiveDot,
  LiveFloat,
  type LiveFloatProps,
  type LiveStart,
  type LiveTone,
  useLiveDuration,
};
