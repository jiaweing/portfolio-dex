"use client";

import "./ambient-music.css";
import { useRef } from "react";
import { type Level, useRoomMusic } from "./use-room-music";

/* The music switch in the room's corner: a paper pill with a note, the
   name of what is playing and three volume steps. */

const LEVELS: { level: Level; word: string }[] = [
  { level: 1, word: "quiet" },
  { level: 2, word: "medium" },
  { level: 3, word: "loud" },
];

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function NoteIcon({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" className="u26-music-icon" viewBox="0 0 24 24">
      <path {...line} d="M9 17.5 V5.5 L19 3.5 V15.5" />
      <ellipse cx="6.6" cy="17.6" fill="currentColor" rx="2.9" ry="2.3" />
      <ellipse cx="16.6" cy="15.6" fill="currentColor" rx="2.9" ry="2.3" />
      {on ? null : <path {...line} d="M3 3 L21 21" strokeWidth="2.6" />}
    </svg>
  );
}

export function RoomMusicControl() {
  const box = useRef<HTMLDivElement>(null);
  const music = useRoomMusic(box);
  const waiting = music.resume && !music.on;
  let status = "Music";
  if (music.on) {
    status = "Now playing";
  } else if (waiting) {
    status = "Tap to resume music";
  }
  return (
    <div
      className="u26-music"
      data-on={music.on}
      data-playing={music.playing}
      data-resume={waiting}
      ref={box}
    >
      <button
        aria-label={
          music.on ? `Pause music, ${music.name}` : `Play music, ${music.name}`
        }
        aria-pressed={music.on}
        className="u26-music-toggle"
        onClick={music.toggle}
        type="button"
      >
        <span className="u26-music-badge">
          <NoteIcon on={music.on} />
        </span>
        <span className="u26-music-text">
          <span className={waiting ? "u26-hand" : "u26-kicker"}>{status}</span>
          <span className="u26-music-name">{music.name}</span>
        </span>
      </button>
      {music.on ? (
        <fieldset className="u26-music-levels">
          <legend className="sr-only">Music volume</legend>
          {LEVELS.map(({ level, word }) => (
            <button
              aria-label={`Volume ${word}`}
              aria-pressed={music.level === level}
              data-lit={music.level >= level}
              data-step={level}
              key={level}
              onClick={() => music.setLevel(level)}
              type="button"
            >
              <i />
            </button>
          ))}
        </fieldset>
      ) : null}
    </div>
  );
}
