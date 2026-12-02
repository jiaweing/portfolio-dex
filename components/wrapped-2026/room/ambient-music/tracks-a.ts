/* Three of the room's tracks: the everyday one, Christmas and Halloween.
   All original apart from two carols from the 1800s (public domain),
   arranged here for a music box. */

import {
  bass,
  bell,
  block,
  creak,
  hat,
  jingle,
  keys,
  kick,
  pad,
  pluck,
  snare,
  theremin,
} from "./kit";
import { bassNote, type Quote, type TrackDef, tune, voicing } from "./song";
import { ch, chance, pick, range, SCALES } from "./theory";

/* ---------- Everyday: "Desk lamp lo-fi", in F ---------- */

const F = {
  I: ch(0, 4, 7, 11, 14),
  ii: ch(2, 5, 9, 12, 16),
  iii: ch(4, 7, 11, 14, 16),
  IV: ch(5, 9, 12, 16, 19),
  iv: ch(5, 8, 12, 14, 17),
  V: ch(7, 5, 9, 11, 14),
  vi: ch(9, 7, 11, 12, 16),
};

/** A laid back beat: kick, brushed snare, hats with a lazy swing */
function beat(
  k: Parameters<TrackDef["bar"]>[0],
  b: Parameters<TrackDef["bar"]>[1],
  { hats = true, ghost = 0.2 } = {}
) {
  const r = b.rng;
  kick(k, b.at(0), 0.8);
  if (chance(r, 0.6)) {
    kick(k, b.at(10), 0.55);
  } else {
    kick(k, b.at(7), 0.45);
  }
  if (chance(r, ghost)) {
    kick(k, b.at(14), 0.3);
  }
  snare(k, b.at(4), 0.6);
  snare(k, b.at(12), 0.65);
  if (hats) {
    for (let s = 0; s < b.steps; s += 2) {
      hat(k, b.at(s), s % 4 === 0 ? 0.5 : 0.32, 0.04, 0.2);
    }
  }
}

export const deskLamp: TrackDef = {
  name: "Desk lamp lo-fi",
  bpm: 74,
  swing: 0.22,
  root: 53,
  scale: SCALES.major,
  progressions: [
    [F.I, F.vi, F.ii, F.V],
    [F.IV, F.iii, F.ii, F.I],
    [F.ii, F.V, F.I, F.I],
    [F.IV, F.iv, F.I, F.vi],
    [F.vi, F.IV, F.I, F.V],
  ],
  motif: { density: 0.38, span: 6, grid: 2 },
  tone: 3600,
  dust: 0.05,
  level: 1,
  bar(k, b) {
    const r = b.rng;
    const e = b.energy * b.density;
    const chord = voicing(b);
    // Keys: one long chord, or a little comping pattern
    if (e < 0.4 || chance(r, 0.3)) {
      for (const [i, n] of chord.entries()) {
        keys(k, n, b.at(0) + i * 0.012, b.spb * 3.6, 0.42);
      }
    } else {
      const hits = pick(r, [
        [0, 6, 10],
        [0, 7, 12],
        [0, 10],
        [2, 8, 14],
      ]);
      for (const s of hits) {
        for (const [i, n] of chord.entries()) {
          keys(k, n, b.at(s) + i * 0.01, b.spb * (s === 0 ? 1.4 : 0.8), 0.36);
        }
      }
    }
    bass(k, bassNote(b), b.at(0), b.spb * 2.2, 0.75);
    if (e > 0.45) {
      bass(
        k,
        bassNote(b, b.next) + (chance(r, 0.5) ? 0 : 7),
        b.at(10),
        b.spb * 1.4,
        0.55
      );
    }
    if (e > 0.32) {
      beat(k, b, { hats: e > 0.45 });
    }
    if (e > 0.5) {
      tune(b, 1, (m, t, len) => keys(k, m + 12, t, len, 0.32, { bell: 0.6 }));
    } else if (chance(r, 0.3 * b.density)) {
      // A stray note on the music box, now and then
      bell(k, pick(r, chord) + 24, b.at(pick(r, [6, 10, 14])), 0.35);
    }
  },
};

/* ---------- Christmas: "Snowfall lo-fi", in C ---------- */

const C = {
  I: ch(0, 4, 7, 11, 14),
  ii: ch(2, 5, 9, 12, 16),
  II7: ch(2, 6, 9, 12, 14),
  iii: ch(4, 7, 11, 14, 16),
  IV: ch(5, 9, 12, 16, 19),
  V: ch(7, 5, 9, 11, 14),
  V7: ch(7, 5, 11, 14, 17),
  vi: ch(9, 7, 12, 16, 19),
};

/** Jingle Bells (James Lord Pierpont, 1857): the chorus */
const JINGLE: Quote = {
  name: "Jingle Bells",
  notes: [
    [4, 4],
    [4, 4],
    [4, 8],
    [4, 4],
    [4, 4],
    [4, 8],
    [4, 4],
    [7, 4],
    [0, 6],
    [2, 2],
    [4, 16],
    [5, 4],
    [5, 4],
    [5, 6],
    [5, 2],
    [5, 4],
    [4, 4],
    [4, 4],
    [4, 2],
    [4, 2],
    [4, 4],
    [2, 4],
    [2, 4],
    [4, 4],
    [2, 8],
    [7, 8],
  ],
  chords: [C.I, C.I, C.I, C.I, C.IV, C.I, C.II7, C.V7],
};

/** Deck the Halls (traditional Welsh): the first line, twice */
const DECK_LINE: [number | null, number][] = [
  [7, 6],
  [5, 2],
  [4, 4],
  [2, 4],
  [0, 4],
  [2, 4],
  [4, 4],
  [0, 4],
  [2, 2],
  [4, 2],
  [5, 2],
  [2, 2],
  [4, 6],
  [2, 2],
  [0, 4],
  [-1, 4],
  [0, 8],
];
const DECK: Quote = {
  name: "Deck the Halls",
  notes: [...DECK_LINE, ...DECK_LINE],
  chords: [C.I, C.I, C.V, C.I, C.I, C.I, C.V, C.I],
};

export const snowfall: TrackDef = {
  name: "Snowfall lo-fi",
  bpm: 78,
  swing: 0.14,
  root: 48,
  scale: SCALES.major,
  progressions: [
    [C.I, C.vi, C.IV, C.V],
    [C.IV, C.V, C.iii, C.vi],
    [C.I, C.IV, C.ii, C.V],
    [C.vi, C.ii, C.V, C.I],
  ],
  motif: { density: 0.42, span: 7, grid: 2 },
  quotes: [JINGLE, DECK],
  tone: 4200,
  dust: 0.035,
  level: 0.95,
  bar(k, b) {
    const r = b.rng;
    const e = b.energy * b.density;
    const chord = voicing(b);
    pad(k, chord, b.at(0), b.spb * b.beats, 0.75, { cutoff: 1500 });
    bass(k, bassNote(b), b.at(0), b.spb * 3, 0.6);
    if (chance(r, 0.6)) {
      for (const [i, n] of chord.entries()) {
        keys(k, n, b.at(0) + i * 0.015, b.spb * 2, 0.24);
      }
    }
    if (e > 0.38) {
      // Sleigh bells on the eighths, leaning on two and four
      for (let s = 0; s < b.steps; s += 2) {
        const accent = s % 8 === 4;
        jingle(k, b.at(s), accent ? 0.55 : 0.28);
      }
    }
    if (e > 0.6) {
      kick(k, b.at(0), 0.6);
      kick(k, b.at(8), 0.45);
      snare(k, b.at(4), 0.4, { tone: 2200 });
      snare(k, b.at(12), 0.45, { tone: 2200 });
    }
    const box = (m: number, t: number) =>
      bell(k, m, t, 0.5, { ratio: 4, decay: 1.8, pan: range(r, -0.3, 0.3) });
    if (b.quote || e > 0.45) {
      tune(b, 2, (m, t) => box(m, t));
    } else {
      // A slow music box arpeggio up the chord
      const notes = chord.map((n) => n + 24);
      for (let s = 0; s < b.steps; s += 4) {
        box(notes[(s / 4) % notes.length] as number, b.at(s));
      }
    }
  },
};

/* ---------- Halloween: "Creaky stairs lo-fi", in D minor ---------- */

const D = {
  i: ch(0, 3, 7, 12),
  bII: ch(1, 5, 8, 13),
  iv: ch(5, 8, 12, 15),
  V: ch(7, 11, 14, 19),
  V7: ch(7, 11, 14, 17, 19),
  VI: ch(8, 12, 15, 19),
};

export const creakyStairs: TrackDef = {
  name: "Creaky stairs lo-fi",
  bpm: 88,
  swing: 0.12,
  root: 50,
  scale: SCALES.harmonicMinor,
  progressions: [
    [D.i, D.VI, D.iv, D.V],
    [D.i, D.iv, D.i, D.V7],
    [D.i, D.bII, D.i, D.V],
    [D.VI, D.iv, D.V, D.i],
  ],
  motif: { density: 0.3, span: 5, grid: 4 },
  tone: 3000,
  dust: 0.045,
  level: 1,
  bar(k, b) {
    const r = b.rng;
    const e = b.energy * b.density;
    const root = bassNote(b);
    // The tiptoeing bass: short low plucks, root, fifth, octave, fifth
    const walk = [0, 7, 12, 7];
    for (let q = 0; q < 4; q++) {
      const n = root + (walk[q] as number);
      pluck(k, n, b.at(q * 4), 0.75, {
        bright: 0.3,
        ring: 0.35,
        cutoff: 1400,
        send: 0.15,
      });
      if (e > 0.5 && chance(r, 0.4)) {
        pluck(k, n + pick(r, [1, -1, 0]), b.at(q * 4 + 2), 0.45, {
          bright: 0.3,
          ring: 0.25,
          cutoff: 1200,
          send: 0.15,
        });
      }
    }
    pad(k, voicing(b, -1), b.at(0), b.spb * b.beats, 0.55, {
      cutoff: 700,
      wave: "sawtooth",
      send: 0.6,
    });
    if (e > 0.4) {
      kick(k, b.at(0), 0.6);
      block(k, b.at(4), 79, 0.5, -0.3);
      block(k, b.at(12), 79, 0.55, -0.3);
      if (chance(r, 0.5)) {
        block(k, b.at(14), 84, 0.3, 0.3);
      }
      if (e > 0.6) {
        for (let s = 2; s < b.steps; s += 4) {
          hat(k, b.at(s), 0.3, 0.03, 0.3);
        }
      }
    }
    // The ghostly voice takes every other phrase; a toy celesta the rest
    const ghost = e > 0.42 && Math.floor(b.pos / 2) % 2 === 0;
    if (ghost && b.pos % 2 === 0) {
      const notes: { midi: number; at: number }[] = [];
      const t0 = b.at(0);
      const add = (m: number, t: number) => notes.push({ midi: m, at: t - t0 });
      tune(b, 1, add);
      tune({ ...b, pos: b.pos + 1, at: (s) => b.at(s + b.steps) }, 1, add);
      theremin(k, notes, t0, b.spb * b.beats * 2 - 0.1, 0.8);
    } else if (!ghost && chance(r, 0.7)) {
      const chord = voicing(b, 2);
      for (let i = 0; i < 3; i++) {
        if (chance(r, 0.6)) {
          bell(k, pick(r, chord), b.at(pick(r, [2, 6, 10, 14])), 0.3, {
            ratio: 7.1,
            decay: 1.3,
            pan: range(r, -0.5, 0.5),
          });
        }
      }
    }
    if (chance(r, 0.09)) {
      creak(k, b.at(pick(r, [3, 9])), range(r, 0.8, 1.5), 0.7, range(r, -1, 1));
    }
  },
};
