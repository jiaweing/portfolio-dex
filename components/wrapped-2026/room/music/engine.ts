/* The room music engine, fetched only when the visitor turns music on. It
   plays one piece per season on its own synth, scheduling a little ahead of the
   clock, crossfades when the season changes, rests while the tab is hidden,
   and dips for a moment when a live event asks it to (see duckMusic). */

import { mulberry32 } from "@/lib/random";
import { MUSIC_DUCK_EVENT, type MusicDuck, type MusicSeason } from "./bus";
import { Kit } from "./kit";
import { PIECES } from "./pieces";
import type { Piece } from "./pieces/theory";

/** Overall loudness: kept low, this is background for a room */
const VOLUME = 0.55;
const CROSSFADE = 3.5;
const AHEAD = 1.2;
const TICK_MS = 200;

interface Voice {
  season: MusicSeason;
  kit: Kit;
  piece: Piece;
  bar: number;
  next: number;
  /** When it stops writing new bars; Infinity while it is the one playing */
  until: number;
}

export interface MusicOptions {
  /** Fixed seed, for a repeatable render */
  seed?: number;
  /** false for an OfflineAudioContext: no timers, no page listeners */
  live?: boolean;
}

export function createMusic(ctx: BaseAudioContext, opts: MusicOptions = {}) {
  const live = opts.live ?? true;
  let seed = opts.seed ?? Math.floor(Math.random() * 2 ** 31);

  // Volume (on/off and hidden tab) -> duck -> a soft limiter -> speakers
  const level = ctx.createGain();
  level.gain.value = 0;
  const duck = ctx.createGain();
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -16;
  limit.knee.value = 10;
  limit.ratio.value = 4;
  limit.attack.value = 0.01;
  limit.release.value = 0.3;
  level.connect(duck).connect(limit).connect(ctx.destination);

  let voices: Voice[] = [];
  let playing = false;
  let hidden = false;
  let timer: ReturnType<typeof setInterval> | null = null;

  const pump = (horizon: number) => {
    const now = ctx.currentTime;
    for (const v of voices) {
      if (live && v.next < now - 0.2) {
        // The timer fell behind (a busy or throttled tab): pick up from now
        // rather than piling up bars in the past
        v.next = now + 0.05;
      }
      while (v.next < horizon && v.next < v.until) {
        v.piece.bar(v.bar, v.next);
        v.bar += 1;
        // Read after the bar is written: a piece may change its time from
        // one bar to the next, as Christmas does from carol to carol
        v.next += (v.piece.beats * 60) / v.piece.bpm;
      }
    }
  };

  const retire = (v: Voice, at: number) => {
    v.until = at + CROSSFADE;
    const g = v.kit.fade.gain;
    g.cancelScheduledValues(at);
    g.setValueAtTime(g.value, at);
    g.linearRampToValueAtTime(0, at + CROSSFADE);
    v.kit.end(at + CROSSFADE + 0.1);
  };

  const sweep = () => {
    const now = ctx.currentTime;
    voices = voices.filter((v) => {
      // Let echoes and reverb tails die out before letting go
      if (v.until !== Number.POSITIVE_INFINITY && now > v.until + 5) {
        v.kit.disconnect();
        return false;
      }
      return true;
    });
  };

  const tick = () => {
    if (!playing || hidden) {
      return;
    }
    sweep();
    pump(ctx.currentTime + AHEAD);
  };

  const ramp = (to: number, secs: number) => {
    const now = ctx.currentTime;
    const g = level.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + secs);
  };

  /** Switch to a season's piece, crossfading from the one before */
  const setSeason = (season: MusicSeason, at = ctx.currentTime + 0.05) => {
    const current = voices.find((v) => v.until === Number.POSITIVE_INFINITY);
    if (current?.season === season) {
      return;
    }
    if (current) {
      retire(current, at);
    }
    // biome-ignore lint/suspicious/noBitwiseOperators: a 32 bit LCG step, so each new season gets its own seed
    seed = (seed * 1_103_515_245 + 12_345) >>> 0;
    const kit = new Kit(ctx, level, mulberry32(seed));
    const piece = PIECES[season](kit, at);
    const first = !current;
    kit.fade.gain.setValueAtTime(0, at);
    kit.fade.gain.linearRampToValueAtTime(
      piece.level,
      at + (first ? 0.4 : CROSSFADE)
    );
    voices.push({
      season,
      kit,
      piece,
      bar: 0,
      next: at + (first ? 0.05 : 0.4),
      until: Number.POSITIVE_INFINITY,
    });
    if (live) {
      tick();
    }
  };

  // Only a live context can be paused and resumed
  const real = live ? (ctx as AudioContext) : null;

  const resumeCtx = () => {
    if (real && real.state !== "running") {
      real.resume().catch(() => undefined);
    }
  };

  const suspendSoon = (ms: number, still: () => boolean) => {
    window.setTimeout(() => {
      if (real && still()) {
        real.suspend().catch(() => undefined);
      }
    }, ms);
  };

  /** Turn the music on or off, with a short fade either way */
  const setPlaying = (on: boolean) => {
    if (on === playing) {
      return;
    }
    playing = on;
    if (on) {
      resumeCtx();
      const now = ctx.currentTime;
      for (const v of voices) {
        // Pick up from now rather than racing through the silent gap
        if (v.next < now) {
          v.next = now + 0.1;
        }
      }
      ramp(VOLUME, 2.5);
      tick();
    } else {
      ramp(0, 0.6);
      suspendSoon(800, () => !playing);
    }
  };

  /** Lower the music to `to` (0 to 1) for `ms`, then ease back */
  const duckFor = (to: number, ms: number) => {
    const now = ctx.currentTime;
    const g = duck.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.setTargetAtTime(to, now, 0.12);
    if (to < 1) {
      g.setTargetAtTime(1, now + Math.max(0.3, ms / 1000), 0.45);
    }
  };

  const onDuck = (e: Event) => {
    const d = (e as CustomEvent<MusicDuck>).detail;
    if (d) {
      duckFor(d.level, d.ms);
    }
  };

  const onVisibility = () => {
    hidden = document.visibilityState === "hidden";
    if (hidden) {
      ramp(0, 0.2);
      suspendSoon(260, () => hidden);
    } else if (playing) {
      resumeCtx();
      ramp(VOLUME, 1.2);
      tick();
    }
  };

  if (live) {
    timer = setInterval(tick, TICK_MS);
    window.addEventListener(MUSIC_DUCK_EVENT, onDuck);
    document.addEventListener("visibilitychange", onVisibility);
    hidden = document.visibilityState === "hidden";
  }

  return {
    setSeason,
    setPlaying,
    duck: duckFor,
    get season() {
      return (
        voices.find((v) => v.until === Number.POSITIVE_INFINITY)?.season ?? null
      );
    },
    /** For offline renders: start playing at full level and write it all */
    render(seconds: number) {
      playing = true;
      level.gain.setValueAtTime(VOLUME, 0);
      pump(seconds);
    },
    dispose() {
      if (timer) {
        clearInterval(timer);
      }
      if (live) {
        window.removeEventListener(MUSIC_DUCK_EVENT, onDuck);
        document.removeEventListener("visibilitychange", onVisibility);
      }
      for (const v of voices) {
        v.kit.end(ctx.currentTime);
        v.kit.disconnect();
      }
      voices = [];
      level.disconnect();
      duck.disconnect();
      limit.disconnect();
    },
  };
}

export type Music = ReturnType<typeof createMusic>;
