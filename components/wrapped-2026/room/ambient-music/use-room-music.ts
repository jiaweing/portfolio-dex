"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useSeasonalEffect } from "@/hooks/use-seasonal-effect";
import { skyPhase } from "../season";
import { MusicEngine } from "./engine";
import { forcedTrack, TRACKS, type TrackId, trackFor } from "./tracks";

/* The music's state for the room: off until the visitor turns it on, then
   remembered. A visitor who left it on last time gets a gentle prompt to
   carry on, never sound out of nowhere. It pauses whenever the tab is hidden
   or the room is off screen, follows the season (by date, picked by hand,
   or forced with ?music= or ?season=) and follows the time of day. */

const STORE_ON = "u26-room-music";
const STORE_LEVEL = "u26-room-music-level";

export type Level = 1 | 2 | 3;
const LEVEL_GAIN: Record<Level, number> = { 1: 0.35, 2: 0.6, 3: 1 };

/** The engine playing right now, so room sounds can ask it to sit back */
let live: MusicEngine | null = null;

/** Lower the music for a moment, under one of the room's own sounds */
export function dipRoomMusic(seconds?: number) {
  live?.dip(seconds);
}

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private windows may refuse; the switch still works for this visit
  }
}

function newContext() {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  return Ctor ? new Ctor({ latencyHint: "playback" }) : null;
}

function chooseTrack(effect: ReturnType<typeof useSeasonalEffect>): TrackId {
  const search = window.location.search;
  const forced = forcedTrack(search);
  if (forced) {
    return forced;
  }
  // The room's own ?xmas=1 switch dresses it for Christmas; match it
  const xmas = new URLSearchParams(search).get("xmas");
  if (xmas !== null && !["0", "off", "false"].includes(xmas)) {
    return "christmas";
  }
  return trackFor(effect);
}

export interface RoomMusic {
  /** The visitor wants music (this visit or remembered) */
  on: boolean;
  /** Sound is actually coming out */
  playing: boolean;
  /** Turned on last time: waiting for a tap to carry on */
  resume: boolean;
  level: Level;
  track: TrackId;
  name: string;
  toggle: () => void;
  setLevel: (level: Level) => void;
}

export function useRoomMusic(watch: RefObject<HTMLElement | null>): RoomMusic {
  const effect = useSeasonalEffect();
  const [on, setOn] = useState(false);
  const [resume, setResume] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [level, setLevelState] = useState<Level>(2);
  const [track, setTrack] = useState<TrackId>("default");
  const engine = useRef<MusicEngine | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const want = useRef(false);
  const seen = useRef({ tab: true, screen: true });
  const levelRef = useRef<Level>(2);
  const trackRef = useRef<TrackId>("default");
  const pause = useRef(0);

  // What was chosen last time
  useEffect(() => {
    const saved = Number(read(STORE_LEVEL));
    if (saved === 1 || saved === 2 || saved === 3) {
      levelRef.current = saved;
      setLevelState(saved);
    }
    if (read(STORE_ON) === "on") {
      setResume(true);
    }
  }, []);

  useEffect(() => {
    const id = chooseTrack(effect);
    trackRef.current = id;
    setTrack(id);
    engine.current?.play(id, 2);
  }, [effect]);

  /** Start or stop the sound to match what is wanted and what is seen */
  const sync = useCallback(() => {
    const a = ctx.current;
    const e = engine.current;
    if (!(a && e)) {
      return;
    }
    const go = () => want.current && seen.current.tab && seen.current.screen;
    window.clearTimeout(pause.current);
    if (go()) {
      e.setPhase(skyPhase());
      a.resume()
        .then(() => {
          if (go()) {
            e.setVolume(LEVEL_GAIN[levelRef.current]);
            e.run();
            setPlaying(a.state === "running");
          }
        })
        .catch(() => setPlaying(false));
    } else {
      // Fade, then let the context sleep: no work at all while paused
      e.hold();
      e.setVolume(0);
      setPlaying(false);
      pause.current = window.setTimeout(() => {
        if (!go()) {
          a.suspend().catch(() => undefined);
        }
      }, 400);
    }
  }, []);

  const toggle = useCallback(() => {
    const next = !want.current;
    want.current = next;
    setOn(next);
    setResume(false);
    write(STORE_ON, next ? "on" : "off");
    if (next && !ctx.current) {
      // Made inside the tap, so the browser lets it play
      const a = newContext();
      if (!a) {
        return;
      }
      ctx.current = a;
      const e = new MusicEngine(a, {
        phase: skyPhase(),
        volume: LEVEL_GAIN[levelRef.current],
      });
      engine.current = e;
      live = e;
      e.play(trackRef.current, 1.5);
    }
    sync();
  }, [sync]);

  const setLevel = useCallback((value: Level) => {
    levelRef.current = value;
    setLevelState(value);
    write(STORE_LEVEL, String(value));
    engine.current?.setVolume(LEVEL_GAIN[value]);
  }, []);

  // Pause with the tab, and when the room is scrolled away
  useEffect(() => {
    const onVis = () => {
      seen.current.tab = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    const el = watch.current;
    let io: IntersectionObserver | null = null;
    if (el && "IntersectionObserver" in window) {
      io = new IntersectionObserver(([entry]) => {
        seen.current.screen = entry?.isIntersecting ?? true;
        sync();
      });
      io.observe(el);
    }
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, [watch, sync]);

  // Follow the clock: the sky changes at most every few hours
  useEffect(() => {
    if (!playing) {
      return;
    }
    const t = window.setInterval(
      () => engine.current?.setPhase(skyPhase()),
      60_000
    );
    return () => window.clearInterval(t);
  }, [playing]);

  // Leave nothing behind
  useEffect(
    () => () => {
      window.clearTimeout(pause.current);
      const e = engine.current;
      if (live === e) {
        live = null;
      }
      e?.dispose();
      ctx.current?.close().catch(() => undefined);
      engine.current = null;
      ctx.current = null;
    },
    []
  );

  return {
    on,
    playing,
    resume,
    level,
    track,
    name: TRACKS[track].name,
    toggle,
    setLevel,
  };
}
