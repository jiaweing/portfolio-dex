"use client";

import { useRef, useState } from "react";
import { GLYPH_STROKE } from "./glyphs";
import { useDismiss } from "./use-dismiss";

/** Starting the whole room over. It only shows once there is something to
    put back, and it asks before it does: the press opens a small card that
    says what goes and what stays, with the button that does it. */
export function ResetButton({ onReset }: { onReset: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useDismiss(open, box, () => setOpen(false));

  return (
    <div className="u26-room-secrets u26-room-reset" ref={box}>
      <button
        aria-expanded={open}
        aria-label="Reset the room: start everything over"
        className="u26-room-sound u26-room-reset-btn"
        onClick={() => setOpen((on) => !on)}
        title="Reset the room"
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path {...GLYPH_STROKE} d="M5.2 13.2 a7 7 0 1 0 2 -6.3" />
          <path {...GLYPH_STROKE} d="M4.6 3.9 V8.2 H8.9" />
        </svg>
      </button>
      {open ? (
        <div className="u26-room-list u26-room-reset-list" role="dialog">
          <p className="u26-kicker">Reset the room</p>
          <h2 className="u26-display">Start all over?</h2>
          <p>
            Every find, little figure, secret and live event goes back into
            hiding, with the achievements they gave you. The button for live
            events locks again.
          </p>
          <p className="u26-hand">
            The guestbook, the lights and your sound stay as they are.
          </p>
          <div className="u26-room-reset-foot">
            <button
              className="u26-btn u26-btn--accent"
              onClick={() => {
                setOpen(false);
                onReset();
              }}
              type="button"
            >
              Reset everything
            </button>
            <button
              className="u26-btn"
              onClick={() => setOpen(false)}
              type="button"
            >
              Keep it
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
