"use client";

import "./music/music.css";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  initialMusicSeason,
  type MusicSeason,
  onSiteSeason,
  STORE_MUSIC,
} from "./music/bus";
import type { Music } from "./music/engine";

/* The music note beside the speaker. Music is off until the visitor turns
   it on, the choice is remembered, and the synth is only fetched then, so
   the room costs nothing extra to open. It follows the site's season,
   including one picked by hand in the effect picker or with ?season=. */

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeWidth: 2.4,
} as const;

function newContext() {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

export function MusicToggle() {
  const [on, setOn] = useState(false);
  const [season, setSeason] = useState<MusicSeason>("default");
  const onRef = useRef(false);
  const seasonRef = useRef<MusicSeason>("default");
  const ctx = useRef<AudioContext | null>(null);
  const music = useRef<Music | null>(null);
  const loading = useRef<Promise<Music | null> | null>(null);

  /** Make the audio context (inside a click, where browsers allow it) and
      fetch the synth the first time */
  const ensure = useCallback(() => {
    if (!ctx.current) {
      ctx.current = newContext();
    }
    const a = ctx.current;
    if (!a) {
      return Promise.resolve(null);
    }
    if (a.state !== "running") {
      a.resume().catch(() => undefined);
    }
    loading.current ??= import("./music/engine")
      .then(({ createMusic }) => {
        if (ctx.current !== a) {
          return null;
        }
        const m = createMusic(a);
        m.setSeason(seasonRef.current);
        music.current = m;
        return m;
      })
      .catch(() => null);
    return loading.current;
  }, []);

  const apply = useCallback(
    (want: boolean) => {
      onRef.current = want;
      if (want) {
        ensure().then((m) => m?.setPlaying(onRef.current));
      } else {
        music.current?.setPlaying(false);
      }
    },
    [ensure]
  );

  useEffect(() => {
    const first = initialMusicSeason();
    seasonRef.current = first;
    setSeason(first);
    const stop = onSiteSeason((s) => {
      seasonRef.current = s;
      setSeason(s);
      music.current?.setSeason(s);
    });

    let saved = false;
    try {
      saved = window.localStorage.getItem(STORE_MUSIC) === "on";
    } catch {
      // No storage: music simply starts off
    }
    // Remembered as on: start now if the browser allows it, else on the
    // visitor's first press or key in the room
    const wake = () => {
      if (onRef.current && ctx.current?.state !== "running") {
        ctx.current?.resume().catch(() => undefined);
      }
    };
    if (saved) {
      setOn(true);
      apply(true);
      window.addEventListener("pointerdown", wake);
      window.addEventListener("keydown", wake);
    }

    return () => {
      stop();
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      music.current?.dispose();
      music.current = null;
      loading.current = null;
      ctx.current?.close().catch(() => undefined);
      ctx.current = null;
    };
  }, [apply]);

  const toggle = () => {
    const next = !onRef.current;
    apply(next);
    setOn(next);
    try {
      window.localStorage.setItem(STORE_MUSIC, next ? "on" : "off");
    } catch {
      // The switch still works for this visit
    }
  };

  return (
    <button
      aria-label={on ? "Turn music off" : "Turn music on"}
      aria-pressed={on}
      className="u26-room-sound u26-room-music"
      data-season={season}
      onClick={toggle}
      title={on ? "Music on" : "Music off"}
      type="button"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <g className="u26-room-music-note">
          <path {...line} d="M9.5 17.5 V5.5 L19 3.5 V15.5" />
          <ellipse cx="7" cy="17.6" fill="currentColor" rx="3" ry="2.4" />
          <ellipse cx="16.5" cy="15.6" fill="currentColor" rx="3" ry="2.4" />
        </g>
        {on ? null : (
          <>
            <path
              {...line}
              d="M4 4 L20 20"
              stroke="var(--grey)"
              strokeWidth={6}
            />
            <path {...line} d="M4 4 L20 20" />
          </>
        )}
      </svg>
    </button>
  );
}
