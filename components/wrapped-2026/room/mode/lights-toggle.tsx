"use client";

import { GLYPH_STROKE } from "./glyphs";

/* The lights button beside the music and the sound: the same as the switch
   on the window wall, for anyone who has not spotted it. Pressed in while
   the lights are on; with them off it goes grey and crossed out, the way the
   music and the sound do. */

/** The bulb, and the screw cap under it */
const BULB =
  "M12 3 a6 6 0 0 0 -3.5 10.9 c0.6 0.5 0.9 1.1 0.9 1.8 V16.5 h5.2 v-0.8 c0 -0.7 0.3 -1.3 0.9 -1.8 A6 6 0 0 0 12 3Z";

export function LightsToggle({
  on,
  onToggle,
}: {
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      aria-label={
        on ? "Turn the room's lights off" : "Turn the room's lights on"
      }
      aria-pressed={on}
      className="u26-room-sound u26-room-lights"
      onClick={onToggle}
      title={on ? "Lights on" : "Lights off"}
      type="button"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path
          d={BULB}
          fill={on ? "currentColor" : "none"}
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
        <path {...GLYPH_STROKE} d="M9.8 19 H14.2 M10.6 21.2 H13.4" />
        {on ? null : (
          <>
            <path
              {...GLYPH_STROKE}
              d="M4 4 L20 20"
              stroke="var(--grey)"
              strokeWidth={6}
            />
            <path {...GLYPH_STROKE} d="M4 4 L20 20" />
          </>
        )}
      </svg>
    </button>
  );
}
