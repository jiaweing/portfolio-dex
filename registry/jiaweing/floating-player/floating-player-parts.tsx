"use client";

import { LoaderCircle, Pause, Play } from "lucide-react";
import type { ComponentProps, CSSProperties } from "react";

import { cn } from "@/lib/utils";

/* The pieces the round button and the open panel of the floating player
   share: the play button, the seek bar and the look of the small buttons. */

/** The range input counts in thousandths, fine enough for a smooth drag */
const SEEK_STEPS = 1000;

const iconButton =
  "flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";

/** Seconds as minutes and seconds, such as 1:05 */
function formatClock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(whole / 60);
  return `${mins}:${String(whole % 60).padStart(2, "0")}`;
}

type PlayButtonProps = ComponentProps<"button"> & {
  /** Shows the pause icon */
  playing: boolean;
  /** Shows a spinner in place of the icon */
  busy: boolean;
};

function PlayButton({ playing, busy, className, ...props }: PlayButtonProps) {
  let icon = <Play aria-hidden="true" className="size-4 fill-current" />;
  if (busy) {
    icon = (
      <LoaderCircle
        aria-hidden="true"
        className="size-4 animate-spin motion-reduce:animate-none"
      />
    );
  } else if (playing) {
    icon = <Pause aria-hidden="true" className="size-4 fill-current" />;
  }
  return (
    <button
      aria-busy={busy}
      className={cn(
        "flex shrink-0 touch-manipulation select-none items-center justify-center rounded-full bg-primary text-primary-foreground outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover active:scale-95 motion-reduce:transition-none",
        className
      )}
      {...props}
      type="button"
    >
      {icon}
    </button>
  );
}

interface SeekBarProps {
  /** How far through it is, from 0 to 1 */
  progress: number;
  /** Full length in seconds. Shows the times under the bar. */
  duration?: number;
  /** Name of the slider for screen readers */
  label: string;
  /** Called with 0 to 1 on a drag. Without it the bar only shows progress. */
  onSeek?: (progress: number) => void;
}

function SeekBar({ progress, duration, label, onSeek }: SeekBarProps) {
  const percent = Math.round(progress * 1000) / 10;
  const timed = duration !== undefined;
  const elapsed = formatClock((duration ?? 0) * progress);
  const total = formatClock(duration ?? 0);

  return (
    <div className="min-w-0 flex-1" data-slot="floating-player-seek">
      <div
        className="relative flex h-5 items-center"
        style={{ "--played": `${percent}%` } as CSSProperties}
      >
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full w-(--played) rounded-full bg-primary" />
        </div>
        {/* The real control. It is invisible and sits over the drawn bar, so
            dragging, arrow keys and screen readers all work as on any slider. */}
        <input
          aria-label={label}
          aria-valuetext={timed ? `${elapsed} / ${total}` : `${percent}%`}
          className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
          disabled={!onSeek}
          max={SEEK_STEPS}
          min={0}
          onChange={(event) =>
            onSeek?.(Number(event.currentTarget.value) / SEEK_STEPS)
          }
          step={1}
          type="range"
          value={Math.round(progress * SEEK_STEPS)}
        />
        {onSeek ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-(--played) size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-sm ring-2 ring-popover peer-focus-visible:ring-ring"
          />
        ) : null}
      </div>
      {timed ? (
        <div className="flex justify-between text-muted-foreground text-xs tabular-nums">
          <span>{elapsed}</span>
          <span>{total}</span>
        </div>
      ) : null}
    </div>
  );
}

export { iconButton, PlayButton, SeekBar };
