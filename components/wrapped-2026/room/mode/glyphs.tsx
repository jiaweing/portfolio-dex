"use client";

import type { ReactNode } from "react";

/** A tiny head: the fringe and the round glasses */
export function FigureFace() {
  return (
    <svg aria-hidden="true" className="u26-room-figface" viewBox="0 0 24 24">
      <rect fill="var(--skin)" height="15" rx="5" width="17" x="3.5" y="6" />
      <path
        d="M3 11 C3 4 7 2.5 12 2.5 S21 4 21 11 L18.5 9 L16 10.5 L13.5 8.5 L11 10.5 L8.5 8.5 L6 10.5Z"
        fill="currentColor"
      />
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="8.6" cy="14" r="2.6" />
        <circle cx="15.4" cy="14" r="2.6" />
        <path d="M11.2 13.6 H12.8" />
      </g>
      <path
        d="M10 18 Q12 19.6 14 18"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/** The stroke of the glyphs' outlines */
export const GLYPH_STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// One small drawing for each find, by its id
export const GLYPHS: Record<string, ReactNode> = {
  mail: (
    <>
      <rect {...GLYPH_STROKE} height="14" rx="2" width="20" x="2" y="5" />
      <path {...GLYPH_STROKE} d="M2.5 6.5 L12 13.5 L21.5 6.5" />
    </>
  ),
  diploma: (
    <>
      <path d="M1.5 9.5 L12 5 L22.5 9.5 L12 14Z" fill="currentColor" />
      <path {...GLYPH_STROKE} d="M6.5 13 V17 C6.5 19.6 17.5 19.6 17.5 17 V13" />
      <path {...GLYPH_STROKE} d="M22 9.5 V15.5" />
    </>
  ),
  phone: (
    <>
      <rect
        {...GLYPH_STROKE}
        height="19"
        rx="3"
        width="11.5"
        x="6.25"
        y="2.5"
      />
      <path {...GLYPH_STROKE} d="M9 12 l2.2 2.2 l4 -4.6" />
    </>
  ),
  chair: (
    <>
      <path
        {...GLYPH_STROKE}
        d="M3.5 17.5 L2.5 7.5 L8 11.5 L12 5 L16 11.5 L21.5 7.5 L20.5 17.5Z"
      />
      <path {...GLYPH_STROKE} d="M4.5 20.5 H19.5" />
    </>
  ),
  light: (
    <>
      <circle cx="12" cy="12" fill="currentColor" r="3.2" />
      <path {...GLYPH_STROKE} d="M7.2 7.2 a6.8 6.8 0 0 0 0 9.6" />
      <path {...GLYPH_STROKE} d="M16.8 7.2 a6.8 6.8 0 0 1 0 9.6" />
      <path {...GLYPH_STROKE} d="M3.8 4 a11.4 11.4 0 0 0 0 16" />
      <path {...GLYPH_STROKE} d="M20.2 4 a11.4 11.4 0 0 1 0 16" />
    </>
  ),
  cup: (
    <>
      <path {...GLYPH_STROKE} d="M7 3.5 H17 V9 a5 5 0 0 1 -10 0Z" />
      <path {...GLYPH_STROKE} d="M7 5.5 H3.5 V7 a3.5 3.5 0 0 0 3.5 3.5" />
      <path {...GLYPH_STROKE} d="M17 5.5 H20.5 V7 a3.5 3.5 0 0 1 -3.5 3.5" />
      <path {...GLYPH_STROKE} d="M12 14 V17.5 M7.5 20.5 H16.5 M9 17.5 H15" />
    </>
  ),
  plaque: (
    <>
      <path
        {...GLYPH_STROKE}
        d="M12 2.5 L20 5.5 V11.5 C20 16.5 16.5 20 12 21.5 C7.5 20 4 16.5 4 11.5 V5.5Z"
      />
      <path {...GLYPH_STROKE} d="M8.5 11.8 l2.5 2.5 l4.5 -5" />
    </>
  ),
  medal: (
    <>
      <path {...GLYPH_STROKE} d="M8 2.5 L12 10 L16 2.5" />
      <circle {...GLYPH_STROKE} cx="12" cy="15.5" r="5.5" />
      <circle cx="12" cy="15.5" fill="currentColor" r="1.8" />
    </>
  ),
  bed: (
    <>
      <path {...GLYPH_STROKE} d="M2.5 19.5 V5.5 M2.5 16 H21.5 V19.5" />
      <path {...GLYPH_STROKE} d="M2.5 12 H16.5 a5 5 0 0 1 5 4" />
      <rect {...GLYPH_STROKE} height="3.6" rx="1.8" width="6" x="5" y="8" />
    </>
  ),
  crate: (
    <>
      <path {...GLYPH_STROKE} d="M3 8 L12 3.5 L21 8 V16.5 L12 21 L3 16.5Z" />
      <path {...GLYPH_STROKE} d="M3 8 L12 12.5 L21 8 M12 12.5 V21" />
    </>
  ),
  monitors: (
    <>
      <rect fill="currentColor" height="5" rx="1" width="5" x="3" y="3" />
      <rect {...GLYPH_STROKE} height="4.4" rx="1" width="4.4" x="9.8" y="3.3" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="16" y="3" />
      <rect {...GLYPH_STROKE} height="4.4" rx="1" width="4.4" x="3.3" y="9.8" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="9.5" y="9.5" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="16" y="9.5" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="3" y="16" />
      <rect
        {...GLYPH_STROKE}
        height="4.4"
        rx="1"
        width="4.4"
        x="9.8"
        y="16.3"
      />
      <rect
        {...GLYPH_STROKE}
        height="4.4"
        rx="1"
        width="4.4"
        x="16.3"
        y="16.3"
      />
    </>
  ),
  drawers: (
    <>
      <rect {...GLYPH_STROKE} height="18" rx="2" width="17" x="3.5" y="3" />
      <path {...GLYPH_STROKE} d="M3.5 9 H20.5 M3.5 15 H20.5" />
      <path {...GLYPH_STROKE} d="M10 6 H14 M10 12 H14 M10 18 H14" />
    </>
  ),
  posts: (
    <path
      {...GLYPH_STROKE}
      d="M4.5 20 V13 M9.5 20 V4 M14.5 20 V10 M19.5 20 V15"
    />
  ),
  tv: (
    <>
      <rect {...GLYPH_STROKE} height="12" rx="2" width="19" x="2.5" y="7.5" />
      <path {...GLYPH_STROKE} d="M8 2.5 L12 7 L16 2.5" />
    </>
  ),
};

export function Glyph({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      {GLYPHS[id]}
    </svg>
  );
}

/** A find's glyph in its round pin, as on its card and in the plain list */
export function GlyphPin({ id }: { id: string }) {
  return (
    <span aria-hidden="true" className="u26-room-pin">
      <Glyph id={id} />
    </span>
  );
}
