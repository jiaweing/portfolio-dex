"use client";

import { useRef, useState } from "react";
import { LIVE_SHELF, type LiveName } from "../live";
import { useDismiss } from "./use-dismiss";

/** The live events this visitor has been there for. It only shows once the
    first one is seen, and a press opens the set: what each one was, and a
    nudge for each still to see. Styled as the secrets pill's twin. */
export function LivePill({ seen }: { seen: LiveName[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const total = LIVE_SHELF.length;
  const have = LIVE_SHELF.filter((event) => seen.includes(event.name)).length;
  const all = have >= total;

  useDismiss(open, box, () => setOpen(false));

  return (
    <div className="u26-room-secrets u26-room-events" ref={box}>
      <button
        aria-expanded={open}
        aria-label={`Live events: ${have} of ${total} seen. ${open ? "Hide" : "Show"} the list`}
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
        <div className="u26-room-list u26-room-secrets-list">
          <p className="u26-kicker">Live events seen</p>
          <ul>
            {LIVE_SHELF.map((event) => {
              const was = seen.includes(event.name);
              return (
                <li data-found={was} key={event.name}>
                  <b>{was ? event.title : "? ? ?"}</b>
                  <span className={was ? undefined : "u26-hand"}>
                    {was ? event.seen : event.hint}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
