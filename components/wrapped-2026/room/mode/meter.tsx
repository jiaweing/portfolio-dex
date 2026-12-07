"use client";

import type { Vars } from "../../parts";
import { FIGURE_COUNT } from "../figure-ids";
import type { LiveName } from "../live";
import { MusicToggle } from "../music-toggle";
import type { SecretId } from "../secrets";
import { FigureFace, GLYPH_STROKE } from "./glyphs";
import { LightsToggle } from "./lights-toggle";
import { LivePill } from "./live-pill";
import { ResetButton } from "./reset";
import { SecretsPill } from "./secrets-pill";

export function Meter({
  found,
  total,
  figures,
  secrets,
  events,
  sound,
  onSound,
  lights,
  onLights,
  onReplay,
  onReset,
  unlocked = false,
}: {
  found: number;
  total: number;
  /** Little figures found; the count stays a secret until the first */
  figures: number;
  /** The secrets that are out; their count stays a secret the same way */
  secrets: SecretId[];
  /** The live events this visitor was there for, on any visit */
  events: LiveName[];
  sound: boolean;
  onSound: () => void;
  /** The room's lights, and the button that flips them */
  lights: boolean;
  onLights: () => void;
  /** Plays a live event the visitor has already seen, again */
  onReplay?: (name: LiveName) => void;
  /** Starts the whole room over. Left out while the room is not up, or a
      live event has it. */
  onReset?: () => void;
  /** The ask for a live event has been earned: that is progress too */
  unlocked?: boolean;
}) {
  // Nothing to put back on a first visit, so no button for it
  const progress =
    found > 0 || figures > 0 || secrets.length > 0 || events.length > 0;
  const all = found === total && total > 0;
  const meter: Vars = { "--have": found / Math.max(1, total) };
  return (
    <div className="u26-room-bar-right">
      <p
        aria-live="polite"
        className={`u26-room-count ${all ? "u26-room-count--all" : ""}`}
        style={meter}
      >
        <span className="u26-num">
          {found}
          <small> / {total}</small>
        </span>
        <span className="u26-kicker">{all ? "all found" : "found"}</span>
        <i aria-hidden="true" />
      </p>
      {figures > 0 ? (
        <p
          className={`u26-room-figs ${figures >= FIGURE_COUNT ? "u26-room-figs--all" : ""}`}
        >
          <FigureFace />
          <span className="u26-num">
            {figures}
            <small> / {FIGURE_COUNT}</small>
          </span>
          <span className="sr-only">little figures found</span>
        </p>
      ) : null}
      {secrets.length > 0 ? <SecretsPill found={secrets} /> : null}
      {events.length > 0 ? (
        <LivePill onReplay={onReplay} seen={events} />
      ) : null}
      {onReset && (progress || unlocked) ? (
        <ResetButton onReset={onReset} />
      ) : null}
      <LightsToggle on={lights} onToggle={onLights} />
      <MusicToggle />
      <button
        aria-label={sound ? "Turn sound effects off" : "Turn sound effects on"}
        aria-pressed={sound}
        className="u26-room-sound"
        onClick={onSound}
        title={sound ? "Sound effects on" : "Sound effects off"}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3.5 9.5 H7 L12 5 V19 L7 14.5 H3.5Z" fill="currentColor" />
          {sound ? (
            <path
              {...GLYPH_STROKE}
              d="M15.5 9 a4.5 4.5 0 0 1 0 6 M18 6 a8.5 8.5 0 0 1 0 12"
            />
          ) : (
            <path {...GLYPH_STROKE} d="M16 9.5 L21 14.5 M21 9.5 L16 14.5" />
          )}
        </svg>
      </button>
    </div>
  );
}
