"use client";

import { LIVE_COPY } from "../live";
import { FigureFace } from "./glyphs";
import type { LiveCall, LiveNow, Toast } from "./types";

export function ToastNote({ toast }: { toast: Toast }) {
  return (
    <output
      className={`u26-room-toast ${toast.big ? "u26-room-toast--big" : ""} ${toast.secret ? "u26-room-toast--secret" : ""}`}
    >
      {toast.big ? (
        <span className="u26-tag u26-room-toast-tag">Achievement unlocked</span>
      ) : null}
      {toast.secret ? (
        <span className="u26-tag u26-room-toast-tag">{toast.secret}</span>
      ) : null}
      {toast.live && !toast.big ? (
        <i aria-hidden="true" className="u26-room-live-dot" />
      ) : null}
      {toast.big || toast.live || toast.secret ? null : <FigureFace />}
      <span className="u26-room-toast-title">{toast.title}</span>
      {toast.body ? (
        <span className="u26-room-toast-body">{toast.body}</span>
      ) : null}
    </output>
  );
}

/** Over the room while a live event has it: one big button that skips
    it, its name, the countdown and the words stamped across it, and how to
    skip */
export function LiveCover({
  live,
  call,
  onSkip,
}: {
  live: LiveNow;
  call: LiveCall | null;
  onSkip: () => void;
}) {
  return (
    <>
      <button
        aria-label="Skip the live event"
        className="u26-room-live-veil"
        onClick={onSkip}
        type="button"
      />
      {live.step === "outro" ? null : (
        <p className="u26-room-live-cap">
          <i aria-hidden="true" className="u26-room-live-dot" />
          <span>Live</span>
          <b>
            {live.step === "warn" ? "Event in" : LIVE_COPY[live.name].title}
          </b>
        </p>
      )}
      {call ? (
        <p
          aria-live="assertive"
          className="u26-room-live-call"
          data-count={call.count}
          key={call.key}
        >
          <span>{call.text}</span>
        </p>
      ) : null}
      {live.step === "body" ? (
        <p className="u26-hand u26-room-live-skip">
          <span className="u26-room-hint-mouse">
            click anywhere or press Esc to skip
          </span>
          <span className="u26-room-hint-touch">tap anywhere to skip</span>
        </p>
      ) : null}
    </>
  );
}

/** The way to ask for a live event: a paper pill under the way out, with a
    die on it, since which of them comes is down to chance */
export function LiveAsk({ onAsk }: { onAsk: () => void }) {
  return (
    <button
      className="u26-room-ask"
      onClick={onAsk}
      title="Set off one of the room's live events"
      type="button"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <rect
          fill="none"
          height="17"
          rx="4.5"
          stroke="currentColor"
          strokeWidth="2.4"
          transform="rotate(-9 12 12)"
          width="17"
          x="3.5"
          y="3.5"
        />
        <g fill="currentColor" transform="rotate(-9 12 12)">
          <circle cx="8.4" cy="8.4" r="1.5" />
          <circle cx="15.6" cy="8.4" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="8.4" cy="15.6" r="1.5" />
          <circle cx="15.6" cy="15.6" r="1.5" />
        </g>
      </svg>
      <span>Make something happen</span>
    </button>
  );
}
