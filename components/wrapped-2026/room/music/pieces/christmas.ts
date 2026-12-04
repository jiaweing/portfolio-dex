/* Christmas: the classic carols, one after another on a celesta with sleigh
   bells. The tunes are the old ones everybody knows (see ./carols); the
   playing is the kit's own, so there is still no recording behind it. */

import { clamp } from "@/lib/math";
import type { Rnd } from "@/lib/random";
import {
  arrange,
  type CarolBar,
  type CarolScore,
  chordBeats,
} from "./carol-score";
import { CAROLS } from "./carols";
import { barClock, type Composer, type Piece } from "./theory";

/** The songbook in a new order each time round, never the same carol twice
    in a row */
function songbook(r: Rnd) {
  let queue: number[] = [];
  let last = -1;
  const scores = new Map<number, CarolScore>();
  return (): CarolScore => {
    if (queue.length === 0) {
      queue = CAROLS.map((_, i) => i);
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [queue[i], queue[j]] = [queue[j] as number, queue[i] as number];
      }
      if (queue[0] === last && queue.length > 1) {
        queue.push(queue.shift() as number);
      }
    }
    last = queue.shift() as number;
    let score = scores.get(last);
    if (!score) {
      score = arrange(CAROLS[last] as (typeof CAROLS)[number]);
      scores.set(last, score);
    }
    return score;
  };
}

export const christmas: Composer = (k) => {
  const r = k.rnd;
  k.setDelay(0.42);
  const lead = k.channel({ rev: 0.42, dly: 0.12, pan: -0.12 });
  const keys = k.channel({ rev: 0.3, lowpass: 3400, pan: 0.2 });
  const cel = k.channel({ rev: 0.4, dly: 0.16, pan: 0.18 });
  const pad = k.channel({ rev: 0.5, lowpass: 2200 });
  const bass = k.channel({ lowpass: 700, rev: 0.1 });
  const bells = k.channel({ highpass: 3500, rev: 0.4, gain: 0.8 });
  const chime = k.channel({ rev: 0.6, dly: 0.2 });

  const next = songbook(r);
  let song = next();
  let at = 0;

  /** The held chords and the bass under a bar */
  const harmony = (bar: CarolBar, t: number, b: number, beats: number) => {
    const starts = chordBeats(bar.chords.length, beats);
    bar.chords.forEach((c, i) => {
      const from = starts[i] ?? 0;
      const len = ((starts[i + 1] ?? beats) - from) * b;
      k.pad(pad, t + from * b, c.notes, len, {
        gain: 0.011,
        attack: Math.min(0.8, len * 0.4),
        release: Math.min(1.4, 0.5 + len * 0.5),
        cutoff: 1500,
      });
      k.bass(bass, t + from * b, c.bass, Math.min(len, 2 * b) * 0.8, 0.6);
    });
    const only = bar.chords.length === 1 ? bar.chords[0] : undefined;
    if (only && bar.full && bar.part === "tune") {
      // Root, then the fifth: the left hand of a carol
      k.bass(bass, t + 2 * b, only.bass + 7, 0.7 * b, 0.4);
    }
  };

  /** The right hand's soft chords, off the beat, once a carol fills out */
  const comp = (bar: CarolBar, time: (beat: number) => number, b: number) => {
    const { beats } = song.carol;
    const starts = chordBeats(bar.chords.length, beats);
    for (const beat of beats === 3 ? [1, 2] : [1, 3]) {
      // The chord sounding on this beat: the last one to start by now
      const c = bar.chords.filter((_, i) => (starts[i] ?? 0) <= beat).at(-1);
      const when = time(beat);
      for (const m of c?.notes.slice(-3) ?? []) {
        k.ep(keys, when, m, 0.5 * b, 0.4, { gain: 0.045 });
      }
    }
  };

  /** Sleigh bells: every beat, or more, or only the bar's first */
  const sleigh = (bar: CarolBar, time: (beat: number) => number) => {
    const { beats, bells: per } = song.carol;
    const lift = bar.full ? 1 : 0.65;
    if (per === 0) {
      k.jingle(bells, time(0), 0.22 * lift);
      return;
    }
    for (let s = 0; s < beats * per; s++) {
      const onBeat = s % per === 0 ? 0.2 : 0.12 + r() * 0.05;
      k.jingle(bells, time(s / per), (s === 0 ? 0.32 : onBeat) * lift);
    }
  };

  /** The bar's chord rolled up the celesta, one note every `step` beats,
      stopping where the tune comes in */
  const roll = (
    bar: CarolBar,
    time: (beat: number) => number,
    o: { step: number; decay: number }
  ) => {
    const notes = bar.chords[0]?.notes ?? [];
    const until = bar.notes[0]?.at ?? song.carol.beats;
    [...notes, ...notes.map((m) => m + 12)].forEach((m, i) => {
      if (i * o.step < until) {
        k.bell(cel, time(i * o.step), m + 12, {
          ratio: 4,
          index: 1.1,
          decay: o.decay,
          gain: 0.028,
        });
      }
    });
  };

  /** A soft chime on the key note, to open a carol and to close it */
  const ring = (bar: CarolBar, when: number, up: number) => {
    k.bell(chime, when, (bar.chords[0]?.bass ?? 36) + up, {
      ratio: 1.41,
      index: 1.6,
      decay: 4.5,
      gain: 0.028,
      bright: 0.3,
    });
  };

  /** The two bars before the tune: its first chord, rolled, over bells */
  const leadIn = (bar: CarolBar, t: number, b: number) => {
    const time = barClock(r, t, b);
    if (bar.index === 0) {
      ring(bar, time(0), 36);
    }
    roll(bar, time, { step: 0.5, decay: 1.3 });
    harmony(bar, t, b, song.carol.beats);
    sleigh(bar, time);
  };

  /** The two bars after it: the last chord held under one slow shake of
      the bells, then left to ring */
  const ending = (bar: CarolBar, t: number, b: number) => {
    const c = bar.chords[0];
    if (!c || bar.index > 0) {
      return;
    }
    const { beats } = song.carol;
    const time = barClock(r, t, b);
    ring(bar, time(0), 48);
    roll(bar, time, { step: 0.25, decay: 2.2 });
    k.bass(bass, time(0), c.bass, 2 * b, 0.6);
    k.pad(pad, t, c.notes, 2 * beats * b, {
      gain: 0.012,
      attack: 0.4,
      release: 2.4,
      cutoff: 1700,
    });
    for (let s = 0; s < 12; s++) {
      const v = Math.sin((s / 11) * Math.PI) * 0.32 + 0.05;
      k.jingle(bells, time((s * beats) / 12), v, 0.04);
    }
  };

  /** The tune itself: celesta, joined by the electric piano an octave
      below once the carol fills out */
  const tune = (bar: CarolBar, time: (beat: number) => number, b: number) => {
    for (const n of bar.notes) {
      const when = time(n.at);
      const secs = n.len * b;
      k.bell(lead, when, n.m + 12, {
        ratio: 4,
        index: 0.9,
        decay: clamp(secs * 1.8, 0.9, 3.2),
        gain: n.at === 0 ? 0.058 : 0.05,
      });
      if (bar.full) {
        k.ep(keys, when, n.m, secs * 0.9, 0.5, { gain: 0.06 });
      }
    }
  };

  const piece: Piece = {
    bpm: song.carol.bpm,
    beats: song.carol.beats,
    level: 1.05,
    bar(_i, t) {
      if (at >= song.bars.length) {
        song = next();
        at = 0;
      }
      const bar = song.bars[at] as CarolBar;
      at += 1;
      // Each carol keeps its own time, so the bar's length changes with it
      const { bpm, beats } = song.carol;
      piece.bpm = bpm;
      piece.beats = beats;
      const b = 60 / bpm;

      if (bar.part === "lead-in") {
        leadIn(bar, t, b);
      } else if (bar.part === "ending") {
        ending(bar, t, b);
      } else {
        const time = barClock(r, t, b);
        harmony(bar, t, b, beats);
        if (bar.full) {
          comp(bar, time, b);
        }
        sleigh(bar, time);
      }
      tune(bar, barClock(r, t, b), b);
    },
  };
  return piece;
};
