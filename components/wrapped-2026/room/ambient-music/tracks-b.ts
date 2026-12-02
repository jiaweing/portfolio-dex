/* The other four tracks: New Year, Lunar New Year, Valentine's and Easter.
   All original, apart from Auld Lang Syne (traditional Scottish, public
   domain), which New Year plays now and then in its own arrangement. */

import {
  bass,
  bell,
  block,
  chime,
  chirp,
  cricket,
  drum,
  firework,
  flute,
  gong,
  hat,
  keys,
  kick,
  pad,
  pluck,
  snare,
} from "./kit";
import { bassNote, type Quote, type TrackDef, tune, voicing } from "./song";
import { ch, chance, degree, pick, range, SCALES } from "./theory";

/* ---------- New Year: "Midnight sparklers", in A ---------- */

const A = {
  I: ch(0, 4, 7, 11, 14),
  ii: ch(2, 5, 9, 12, 16),
  IV: ch(5, 9, 12, 16, 19),
  V: ch(7, 11, 14, 18),
  V7: ch(7, 5, 11, 14, 17),
  vi: ch(9, 12, 16, 19),
};

/** Auld Lang Syne (traditional Scottish): the first verse */
const AULD: Quote = {
  name: "Auld Lang Syne",
  notes: [
    [null, 12],
    [-5, 4],
    [0, 6],
    [0, 2],
    [0, 4],
    [4, 4],
    [2, 6],
    [0, 2],
    [2, 4],
    [4, 4],
    [0, 6],
    [0, 2],
    [4, 4],
    [7, 4],
    [9, 12],
    [9, 4],
    [7, 6],
    [4, 2],
    [4, 4],
    [0, 4],
    [2, 6],
    [0, 2],
    [2, 4],
    [4, 4],
    [0, 6],
    [-3, 2],
    [-3, 4],
    [-5, 4],
    [0, 16],
  ],
  chords: [A.V7, A.I, A.V, A.I, A.IV, A.I, A.V, A.IV, A.I],
};

export const sparklers: TrackDef = {
  name: "Midnight sparklers",
  bpm: 90,
  root: 57,
  scale: SCALES.major,
  progressions: [
    [A.I, A.V, A.vi, A.IV],
    [A.IV, A.I, A.V, A.vi],
    [A.vi, A.IV, A.I, A.V],
    [A.I, A.IV, A.ii, A.V],
  ],
  motif: { density: 0.4, span: 6, grid: 2 },
  quotes: [AULD],
  tone: 5200,
  dust: 0.02,
  level: 0.9,
  bar(k, b) {
    const r = b.rng;
    const e = b.energy * b.density;
    const chord = voicing(b);
    pad(k, chord, b.at(0), b.spb * b.beats, 0.6, {
      wave: "sawtooth",
      cutoff: 1900,
    });
    // Sparkling arpeggio: up and down the chord, two octaves up
    const arp = [...chord, ...chord.map((n) => n + 12)].map((n) => n + 12);
    const shape = [...arp, ...arp.slice(1, -1).reverse()];
    const every = e > 0.6 && !b.quote ? 1 : 2;
    for (let s = 0, i = 0; s < b.steps; s += every, i++) {
      bell(k, shape[i % shape.length] as number, b.at(s), s % 4 ? 0.22 : 0.34, {
        ratio: 5,
        decay: 0.9,
        pan: Math.sin(i * 0.9) * 0.6,
        send: 0.5,
      });
    }
    for (let s = 0; s < b.steps; s += 4) {
      bass(k, bassNote(b), b.at(s), b.spb * 0.8, 0.5);
    }
    if (e > 0.4) {
      kick(k, b.at(0), 0.65);
      kick(k, b.at(8), 0.55);
      snare(k, b.at(4), 0.4, { tone: 1300 });
      snare(k, b.at(12), 0.42, { tone: 1300 });
      for (let s = 2; s < b.steps; s += 4) {
        hat(k, b.at(s), 0.42, 0.06, -0.2);
      }
    }
    if (b.quote) {
      tune(b, 1, (m, t, len) => {
        keys(k, m, t, len, 0.5, { bell: 0.8 });
        bell(k, m + 12, t, 0.25, { ratio: 3, decay: 1.2 });
      });
    } else if (e > 0.55) {
      tune(b, 1, (m, t, len) => keys(k, m, t, len, 0.38));
    }
    // Fireworks a long way off; more of them late at night
    if (chance(r, b.phase === "night" ? 0.35 : 0.2)) {
      const at = b.at(Math.floor(range(r, 0, b.steps)));
      const pan = range(r, -0.8, 0.8);
      firework(k, at, range(r, 0.5, 0.9), pan);
      if (chance(r, 0.35)) {
        firework(k, at + range(r, 0.3, 0.8), range(r, 0.3, 0.6), -pan);
      }
    }
  },
};

/* ---------- Lunar New Year: "Lantern walk", D pentatonic ---------- */

const P = {
  I: ch(0, 7, 12, 16, 21),
  ii: ch(2, 9, 14, 19),
  V: ch(7, 9, 14, 16, 19),
  vi: ch(9, 12, 16, 21),
};

export const lanternWalk: TrackDef = {
  name: "Lantern walk",
  bpm: 84,
  root: 50,
  scale: SCALES.majorPenta,
  progressions: [
    [P.I, P.vi, P.ii, P.V],
    [P.I, P.V, P.vi, P.I],
    [P.vi, P.ii, P.V, P.I],
    [P.I, P.I, P.vi, P.V],
  ],
  motif: { density: 0.45, span: 6, grid: 2 },
  tone: 4600,
  dust: 0.015,
  level: 0.95,
  bar(k, b) {
    const r = b.rng;
    const e = b.energy * b.density;
    const root = bassNote(b);
    const zheng = { bright: 0.62, ring: 2.2, send: 0.4 };
    // A sweep up the strings to open a section
    if (b.pos === 0) {
      for (let i = 0; i < 9; i++) {
        pluck(k, degree(b.root + 12, b.scale, i), b.at(0) + i * 0.035, 0.35, {
          ...zheng,
          ring: 1.2,
          pan: -0.4 + i * 0.1,
        });
      }
      if (b.section > 0 && chance(r, 0.5)) {
        gong(k, b.at(0), 0.6);
      }
    }
    // Lower strings rolling under it: root, fifth, octave, fifth
    const roll = [0, 7, 12, 7, 0, 7, 12, 14];
    for (let s = 0, i = 0; s < b.steps; s += 2, i++) {
      if (e < 0.4 && i % 2) {
        continue;
      }
      pluck(k, root + 12 + (roll[i] as number), b.at(s), i % 4 ? 0.3 : 0.45, {
        ...zheng,
        ring: 1.4,
        pan: -0.25,
      });
    }
    pad(k, voicing(b, -1).slice(0, 2), b.at(0), b.spb * b.beats, 0.4, {
      wave: "sine",
      cutoff: 900,
    });
    // The tune on the high strings, pressed and wavered on long notes
    if (e > 0.3) {
      tune(b, 2, (m, t, len) => {
        const long = len > b.spb * 0.9;
        pluck(k, m, t, 0.55, {
          ...zheng,
          bend: long && chance(r, 0.35) ? 200 : 0,
          vibrato: long ? 18 : 0,
          pan: 0.2,
        });
      });
    }
    if (e > 0.4) {
      block(k, b.at(0), 86, 0.5, 0.3);
      block(k, b.at(4), 81, 0.35, 0.3);
      block(k, b.at(8), 86, 0.45, 0.3);
      block(k, b.at(10), 86, 0.3, 0.3);
      block(k, b.at(12), 81, 0.35, 0.3);
      drum(k, b.at(0), 0.6, 43);
      drum(k, b.at(10), 0.4, 43);
      if (e > 0.6 && chance(r, 0.5)) {
        drum(k, b.at(14), 0.3, 47);
      }
    }
    if (b.pos % 4 === 0 && e > 0.35) {
      chime(k, b.at(0), 0.6, -0.3);
    }
  },
};

/* ---------- Valentine's: "Love letter Rhodes", in E flat ---------- */

const E = {
  I: ch(0, 4, 7, 11, 14),
  ii: ch(2, 5, 9, 12, 14),
  iii: ch(4, 7, 11, 14, 16),
  III7: ch(4, 8, 11, 14, 17),
  IV: ch(5, 9, 12, 16, 19),
  iv: ch(5, 8, 12, 14, 17),
  V: ch(7, 5, 9, 12, 14),
  vi: ch(9, 12, 16, 19, 21),
};

export const loveLetter: TrackDef = {
  name: "Love letter Rhodes",
  bpm: 66,
  swing: 0.16,
  root: 51,
  scale: SCALES.major,
  progressions: [
    [E.I, E.iii, E.IV, E.V],
    [E.IV, E.V, E.iii, E.vi],
    [E.ii, E.V, E.I, E.vi],
    [E.I, E.III7, E.vi, E.V],
    [E.IV, E.iv, E.I, E.I],
  ],
  motif: { density: 0.34, span: 6, grid: 2 },
  tone: 3400,
  dust: 0.03,
  level: 1,
  bar(k, b) {
    const r = b.rng;
    const e = b.energy * b.density;
    const chord = voicing(b);
    // Rolled chords, slow: a long one on one, sometimes a push before three
    const roll = (t: number, len: number, vel: number) => {
      for (const [i, n] of chord.entries()) {
        keys(k, n, t + i * 0.03, len, vel, { pan: (i - 1.5) * 0.15 });
      }
    };
    roll(b.at(0), b.spb * 2.4, 0.42);
    if (e > 0.4 && chance(r, 0.6)) {
      roll(b.at(pick(r, [7, 10, 14])), b.spb * 1.4, 0.3);
    }
    pad(k, chord, b.at(0), b.spb * b.beats, 0.3, { cutoff: 1100, send: 0.6 });
    bass(k, bassNote(b), b.at(0), b.spb * 2.6, 0.7);
    if (e > 0.5) {
      bass(k, bassNote(b) + 7, b.at(12), b.spb * 0.9, 0.45);
    }
    if (e > 0.35) {
      kick(k, b.at(0), 0.55);
      kick(k, b.at(10), 0.4);
      snare(k, b.at(4), 0.35, { tone: 1500 });
      snare(k, b.at(12), 0.38, { tone: 1500 });
      for (let s = 0; s < b.steps; s += 2) {
        hat(k, b.at(s), s % 4 ? 0.2 : 0.3, 0.08);
      }
    }
    if (e > 0.45) {
      tune(b, 1, (m, t, len) =>
        keys(k, m + 12, t, len, 0.3, { bell: 0.5, pan: 0.2 })
      );
    }
  },
};

/* ---------- Easter: "Spring meadow", in G, three to a bar ---------- */

const G = {
  I: ch(0, 4, 7, 12),
  ii: ch(2, 5, 9, 14),
  IV: ch(5, 9, 12, 17),
  V: ch(7, 11, 14, 19),
  vi: ch(9, 12, 16, 21),
};

export const springMeadow: TrackDef = {
  name: "Spring meadow",
  bpm: 100,
  beats: 3,
  root: 55,
  scale: SCALES.major,
  progressions: [
    [G.I, G.IV, G.I, G.V],
    [G.I, G.vi, G.IV, G.V],
    [G.IV, G.V, G.I, G.vi],
    [G.vi, G.ii, G.V, G.I],
  ],
  barsPerChord: 2,
  motif: { density: 0.42, span: 6, grid: 2 },
  tone: 5000,
  dust: 0,
  level: 0.95,
  bar(k, b) {
    const r = b.rng;
    const e = b.energy * b.density;
    const root = bassNote(b);
    const chord = voicing(b);
    // A harp rippling through the chord in eighths
    const ripple = [root + 12, ...chord, chord[1] ?? root + 19];
    for (let s = 0, i = 0; s < b.steps; s += 2, i++) {
      pluck(k, ripple[i % ripple.length] as number, b.at(s), 0.35, {
        bright: 0.42,
        ring: 2,
        send: 0.45,
        pan: Math.sin(i) * 0.3,
      });
    }
    pluck(k, root, b.at(0), 0.6, { bright: 0.3, ring: 1.4, cutoff: 900 });
    pad(k, chord, b.at(0), b.spb * b.beats, 0.35, {
      wave: "sine",
      cutoff: 1600,
    });
    if (e > 0.4) {
      tune(b, 1, (m, t, len) =>
        flute(k, m + 12, t, Math.max(0.2, len * 0.95), 0.65, { pan: 0.15 })
      );
    }
    if (e > 0.6) {
      hat(k, b.at(4), 0.25, 0.08, 0.4);
      hat(k, b.at(8), 0.25, 0.08, 0.4);
    }
    // Birds by day, crickets at night, at their own times, not on the beat
    const night = b.phase === "night";
    const bar = b.spb * b.beats;
    const calls = night ? 2 : 1 + (b.phase === "dawn" ? 1 : 0);
    for (let i = 0; i < calls; i++) {
      if (chance(r, night ? 0.6 : 0.45)) {
        const at = b.t + range(r, 0, bar);
        const pan = range(r, -0.9, 0.9);
        if (night) {
          cricket(k, at, 0.8, pan);
        } else {
          chirp(k, at, range(r, 0.5, 1), pan);
        }
      }
    }
  },
};
