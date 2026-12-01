"use client";

import { liveLines } from "../live";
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
            {live.step === "warn"
              ? (liveLines(live.name).warn ?? "Event in")
              : liveLines(live.name).title}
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
