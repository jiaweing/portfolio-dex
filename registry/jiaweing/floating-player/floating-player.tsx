"use client";

import { ChevronDown, ChevronUp, Settings2, Square } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";
import {
  iconButton,
  PlayButton,
  SeekBar,
} from "@/registry/jiaweing/floating-player/floating-player-parts";

type FloatingPlayerLabel =
  | "player"
  | "play"
  | "pause"
  | "resume"
  | "stop"
  | "seek"
  | "settings"
  | "open"
  | "close";

interface FloatingPlayerProps {
  /** Whether sound is coming out now */
  playing: boolean;
  /** Called by the play button, for play, pause and resume alike */
  onPlayPause: () => void;
  /** How far through it is, from 0 to 1 */
  progress?: number;
  /** Full length in seconds. Shows the time passed and the total under the bar. */
  duration?: number;
  /** Called with 0 to 1 when the bar is dragged. Leave out and the bar only shows progress. */
  onSeek?: (progress: number) => void;
  /** Called by the stop button. Leave out to hide the button. */
  onStop?: () => void;
  /** Shows a spinner on the play button while the audio loads */
  busy?: boolean;
  /** Whether something is loaded or part played. Leave out and it is true while playing or once progress passes 0. */
  active?: boolean;
  /** Shown at the top of the open panel */
  title?: ReactNode;
  /** Your own settings, such as voice or speed. Shown behind a gear button. */
  children?: ReactNode;
  /** Controls whether the panel is open. Leave out and it keeps its own state. */
  open?: boolean;
  /** Whether the panel starts open when it keeps its own state */
  defaultOpen?: boolean;
  /** Called when the panel opens or closes */
  onOpenChange?: (open: boolean) => void;
  /** How long the round button is held before the panel opens, in milliseconds */
  holdDelay?: number;
  /** Labels for the controls, for other languages */
  labels?: Partial<Record<FloatingPlayerLabel, string>>;
  /** Extra classes, such as where it sits. Pass `absolute` to keep it inside a box. */
  className?: string;
}

const DEFAULT_LABELS: Record<FloatingPlayerLabel, string> = {
  player: "Audio player",
  play: "Listen",
  pause: "Pause",
  resume: "Resume",
  stop: "Stop",
  seek: "Seek",
  settings: "Settings",
  open: "Show the full controls",
  close: "Hide the controls",
};

/** How long after a press the new button may still take focus, in milliseconds */
const FOCUS_WINDOW = 1000;

/**
 * The Listen player that floats in a corner while a page is read aloud. It
 * rests as one round play button and opens into a panel with stop, a seek
 * bar and your own settings. It plays nothing itself: you pass the state in
 * and it calls you back, so it works with any audio or speech source.
 */
function FloatingPlayer({
  playing,
  onPlayPause,
  progress = 0,
  duration,
  onSeek,
  onStop,
  busy = false,
  active,
  title,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  holdDelay = 450,
  labels: labelsProp,
  className,
}: FloatingPlayerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const reduce = useReducedMotion();
  const settingsId = useId();
  const [selfOpen, setSelfOpen] = useState(defaultOpen);
  const isOpen = open ?? selfOpen;
  const [showSettings, setShowSettings] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // True once a hold opened the panel, so letting go does not also press play
  const held = useRef(false);
  // The button under the finger goes away when the panel swaps, so focus is
  // handed to the button that takes its place. This holds the time of the
  // press that asked for the swap.
  const swapAsked = useRef(Number.NEGATIVE_INFINITY);

  const amount = Math.max(0, Math.min(progress, 1));
  const isActive = active ?? (playing || amount > 0);
  const idleLabel = isActive ? labels.resume : labels.play;
  const playLabel = playing ? labels.pause : idleLabel;

  const clearHold = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  useEffect(
    () => () => {
      if (holdTimer.current) {
        clearTimeout(holdTimer.current);
      }
    },
    []
  );

  useEffect(() => {
    if (!isOpen) {
      held.current = false;
    }
  }, [isOpen]);

  const setOpen = (next: boolean) => {
    clearHold();
    swapAsked.current = performance.now();
    setSelfOpen(next);
    onOpenChange?.(next);
  };

  const startHold = () => {
    clearHold();
    held.current = false;
    holdTimer.current = setTimeout(() => {
      held.current = true;
      setOpen(true);
    }, holdDelay);
  };

  const pressPlay = () => {
    if (held.current) {
      held.current = false;
      return;
    }
    onPlayPause();
  };

  // Stable, so it runs when a button mounts and not on every render. A swap
  // asked for long ago (a controlled panel that never opened) is ignored.
  const takeFocus = useCallback((el: HTMLButtonElement | null) => {
    if (el && performance.now() - swapAsked.current < FOCUS_WINDOW) {
      swapAsked.current = Number.NEGATIVE_INFINITY;
      el.focus();
    }
  }, []);

  const swap = { duration: reduce ? 0 : 0.2, ease: "easeOut" } as const;
  const hidden = (y: number, scale: number) =>
    reduce ? { opacity: 0 } : { opacity: 0, y, scale };

  return (
    <div
      className={cn(
        "fixed bottom-4 left-4 z-40 max-w-[calc(100%-2rem)]",
        className
      )}
      data-slot="floating-player"
      data-state={isOpen ? "open" : "closed"}
    >
      <AnimatePresence initial={false} mode="wait">
        {isOpen ? (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label={labels.player}
            className="w-[22rem] max-w-full origin-bottom-left rounded-2xl bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
            exit={hidden(12, 0.95)}
            initial={hidden(12, 0.95)}
            key="panel"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setOpen(false);
              }
            }}
            role="group"
            transition={swap}
          >
            <div className="flex items-center justify-between gap-2 pl-1">
              <div className="min-w-0 truncate font-medium text-sm">
                {title ?? labels.player}
              </div>
              <button
                aria-label={labels.close}
                className={iconButton}
                onClick={() => setOpen(false)}
                ref={takeFocus}
                type="button"
              >
                <ChevronDown aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <PlayButton
                aria-label={playLabel}
                busy={busy}
                className="size-9"
                onClick={onPlayPause}
                playing={playing}
              />
              {onStop ? (
                <button
                  aria-label={labels.stop}
                  className={iconButton}
                  disabled={!isActive}
                  onClick={onStop}
                  type="button"
                >
                  <Square
                    aria-hidden="true"
                    className="size-3.5 fill-current"
                  />
                </button>
              ) : null}
              <SeekBar
                duration={duration}
                label={labels.seek}
                onSeek={onSeek}
                progress={amount}
              />
              {children ? (
                <button
                  aria-controls={settingsId}
                  aria-expanded={showSettings}
                  aria-label={labels.settings}
                  className={cn(
                    iconButton,
                    showSettings && "bg-muted text-foreground"
                  )}
                  onClick={() => setShowSettings(!showSettings)}
                  type="button"
                >
                  <Settings2 aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </div>

            <AnimatePresence initial={false}>
              {children && showSettings ? (
                <motion.div
                  animate={{ height: "auto", opacity: 1 }}
                  className="overflow-hidden"
                  exit={{ height: 0, opacity: 0 }}
                  id={settingsId}
                  initial={{ height: 0, opacity: 0 }}
                  key="settings"
                  transition={swap}
                >
                  <div className="px-1 pt-3 pb-1">{children}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label={labels.player}
            className="flex w-fit origin-bottom-left items-center gap-0.5 rounded-full bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
            exit={hidden(10, 0.9)}
            initial={hidden(10, 0.9)}
            key="trigger"
            role="group"
            transition={swap}
          >
            {/* A press plays or pauses. A hold, or the menu a long press
                brings up on a phone, opens the full controls. */}
            <PlayButton
              aria-label={playLabel}
              busy={busy}
              className="size-11"
              onClick={pressPlay}
              onContextMenu={(event) => {
                event.preventDefault();
                setOpen(true);
              }}
              onPointerCancel={clearHold}
              onPointerDown={startHold}
              onPointerLeave={clearHold}
              onPointerUp={clearHold}
              playing={playing}
            />
            <button
              aria-label={labels.open}
              className={iconButton}
              onClick={() => setOpen(true)}
              ref={takeFocus}
              type="button"
            >
              <ChevronUp aria-hidden="true" className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { FloatingPlayer, type FloatingPlayerLabel, type FloatingPlayerProps };
