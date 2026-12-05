"use client";

import { useRef, useState } from "react";
import type { Vars } from "../../parts";
import { GLYPH_STROKE } from "./glyphs";
import { useDismiss } from "./use-dismiss";
import type { LockPart } from "./use-live-lock";

/* What the locked list says for each kind of thing. The little figures and
   the secrets are not named until the first of each is out, the same as
   their counters in the bar. */
const PART_COPY: Record<
  LockPart["id"],
  { name: string; unit: string; riddle?: string }
> = {
  finds: { name: "The finds", unit: "picked up" },
  figures: {
    name: "The little figures",
    unit: "found",
    riddle: "Somebody small is hiding in here. More than one of them.",
  },
  secrets: {
    name: "The secrets",
    unit: "found",
    riddle: "The room does things nobody told you it could.",
  },
};

/** The die: which event comes is down to chance */
function Die() {
  return (
    <svg aria-hidden="true" key="die" viewBox="0 0 24 24">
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
  );
}

function Padlock() {
  return (
    <svg aria-hidden="true" key="lock" viewBox="0 0 24 24">
      <path {...GLYPH_STROKE} d="M7.5 10.5 V7.5 a4.5 4.5 0 0 1 9 0 V10.5" />
      <rect
        fill="currentColor"
        height="10.5"
        rx="3"
        width="15"
        x="4.5"
        y="10"
      />
      <circle cx="12" cy="15.2" fill="var(--paper-3)" r="1.7" />
    </svg>
  );
}

/** The way to ask for a live event: a paper pill beside the way out, the
    same size, that only asks "What's this?". It is the prize for finding everything in the room. Until then it wears a
    padlock, fills up as things are found, and a press lists what is left. */
export function LiveAsk({
  unlocked,
  parts,
  progress,
  onAsk,
}: {
  unlocked: boolean;
  parts: LockPart[];
  /** How much of everything is found, from 0 to 1 */
  progress: number;
  onAsk: () => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const listed = open && !unlocked;
  useDismiss(listed, box, () => setOpen(false));
  const fill: Vars = { "--have": progress };

  return (
    <div className="u26-room-ask-box" ref={box}>
      <button
        aria-expanded={unlocked ? undefined : listed}
        className="u26-room-ask"
        data-locked={!unlocked}
        onClick={unlocked ? () => onAsk() : () => setOpen((on) => !on)}
        style={fill}
        title={
          unlocked
            ? "Set off one of the room's live events"
            : "Locked until everything in the room is found"
        }
        type="button"
      >
        {unlocked ? <Die /> : <Padlock />}
        <span>What's this?</span>
        {unlocked ? null : <span className="sr-only">, locked</span>}
      </button>
      {listed ? (
        <div className="u26-room-list u26-room-ask-list">
          <p className="u26-kicker">Locked</p>
          <p className="u26-room-ask-why">
            Find everything in the room and this button sets off a live event,
            whenever you like.
          </p>
          <ul>
            {parts.map((part) => {
              const copy = PART_COPY[part.id];
              const known = part.have > 0 || !copy.riddle;
              const row: Vars = { "--have": part.have / Math.max(1, part.of) };
              return (
                <li
                  data-found={part.have >= part.of}
                  data-known={known}
                  key={part.id}
                  style={row}
                >
                  <b>{known ? copy.name : "? ? ?"}</b>
                  <span className={known ? undefined : "u26-hand"}>
                    {known
                      ? `${part.have} of ${part.of} ${copy.unit}`
                      : copy.riddle}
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
