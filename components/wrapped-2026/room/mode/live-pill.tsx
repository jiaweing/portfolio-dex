"use client";

import "../styles/live-shelf.css";
import { useEffect, useRef, useState } from "react";
import type { Vars } from "../../parts";
import { LIVE_SHELF, type LiveName } from "../live";
import { useDismiss } from "./use-dismiss";

/** A still from the middle of each event, shot from the room itself */
const ART: Record<LiveName, string> = {
  strike: "/images/room-live/strike.webp",
  launch: "/images/room-live/launch.webp",
  rift: "/images/room-live/rift.webp",
  whale: "/images/room-live/whale.webp",
  float: "/images/room-live/float.webp",
  drift: "/images/room-live/drift.webp",
  newyear: "/images/room-live/newyear.webp",
};

/** Each poster hangs a little crooked, and straightens on hover */
const TILTS = [-1.6, 1.2, -0.8, 1.8, 1.1, -1.4, 0.7];

/** One event on the wall: a still and what it was once seen, a dark
    question mark and a nudge until then */
function Poster({
  event,
  seen,
  tilt,
  onPlay,
}: {
  event: (typeof LIVE_SHELF)[number];
  seen: boolean;
  tilt: number;
  onPlay?: () => void;
}) {
  const style: Vars = { "--tilt": `${tilt}deg` };
  return (
    <li className="u26-room-event" data-seen={seen} style={style}>
      <div className="u26-room-event-art">
        {/* biome-ignore lint/performance/noImgElement: a small still inside the room's own overlay, loaded only when the list opens */}
        <img
          alt=""
          decoding="async"
          height={480}
          src={ART[event.name]}
          width={640}
        />
        {seen ? (
          <span className="u26-room-event-stamp">Seen</span>
        ) : (
          <span aria-hidden="true" className="u26-room-event-q">
            ?
          </span>
        )}
      </div>
      <div className="u26-room-event-text">
        <b>{seen ? event.title : "? ? ?"}</b>
        <span className={seen ? undefined : "u26-hand"}>
          {seen ? event.seen : event.hint}
        </span>
      </div>
      {seen && onPlay ? (
        <button className="u26-room-event-play" onClick={onPlay} type="button">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M8 5.5 L19 12 L8 18.5Z" fill="currentColor" />
          </svg>
          Watch again
        </button>
      ) : null}
    </li>
  );
}

/** The live events this visitor has been there for. It only shows once the
    first one is seen, and a press opens the set as a wall of event posters:
    the ones seen in full colour with a way to watch them again, the rest
    blacked out behind a question mark with a nudge for how to catch them. */
export function LivePill({
  seen,
  onReplay,
}: {
  seen: LiveName[];
  /** Plays one the visitor has already seen, again */
  onReplay?: (name: LiveName) => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const total = LIVE_SHELF.length;
  const have = LIVE_SHELF.filter((event) => seen.includes(event.name)).length;
  const all = have >= total;
  const fill: Vars = { "--have": have / total };

  useDismiss(open, box, () => setOpen(false));

  // Fetch the posters' stills while the room sits idle, so they are already
  // there the first time the list opens instead of popping in
  useEffect(() => {
    // Not for someone saving data: the stills then load when the list opens
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (connection?.saveData) {
      return;
    }
    const warm = () => {
      for (const src of Object.values(ART)) {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      }
    };
    // A short wait, so the room's own first frames come first
    const t = window.setTimeout(warm, 2500);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="u26-room-secrets u26-room-events" ref={box}>
      <button
        aria-expanded={open}
        aria-label={`Live events: ${have} of ${total} seen. ${open ? "Hide" : "Show"} them`}
        className={`u26-room-secrets-pill u26-room-events-pill ${all ? "u26-room-secrets-pill--all" : ""}`}
        onClick={() => setOpen((on) => !on)}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="15.5" cy="8.5" fill="currentColor" r="5" />
          <path
            d="M11.6 12.4 L3 21 M9.2 8.6 L4.4 13.4 M15.4 14.8 L10.6 19.6"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2.4"
          />
        </svg>
        <span className="u26-num">
          {have}
          <small> / {total}</small>
        </span>
      </button>
      {open ? (
        <div className="u26-room-list u26-room-events-list">
          <div className="u26-room-events-head">
            <p className="u26-room-events-live">
              <i aria-hidden="true" />
              Live events
            </p>
            <p className="u26-room-events-count">
              <b className="u26-num">{have}</b> of {total} seen
            </p>
            <span
              aria-hidden="true"
              className="u26-room-events-meter"
              style={fill}
            />
          </div>
          <ul className="u26-room-events-grid">
            {LIVE_SHELF.map((event, i) => (
              <Poster
                event={event}
                key={event.name}
                onPlay={
                  onReplay
                    ? () => {
                        setOpen(false);
                        onReplay(event.name);
                      }
                    : undefined
                }
                seen={seen.includes(event.name)}
                tilt={TILTS[i % TILTS.length]}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
