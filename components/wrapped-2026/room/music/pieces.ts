/* One piece of music per season, all original and all generative: chords
   are voiced by hand, and every melody, arpeggio and fill is grown bar by
   bar from a seeded random walk over the season's scale, so nothing here is
   (or quotes) an existing tune. Each piece is a function that, given a bar
   number and its start time, schedules that bar. */

import type { MusicSeason } from "./bus";
import { easter, lunar, valentines } from "./pieces/spring";
import {
  type Chord,
  type Composer,
  chance,
  chord,
  jitter,
  PENTATONIC,
  pcs,
  pick,
  scale,
  sectionMelody,
  snap,
  swing,
} from "./pieces/theory";
import { christmas, halloween, newyear } from "./pieces/year-end";

export type { Composer, Piece } from "./pieces/theory";

/* ---------- Default: a cosy lo-fi loop ---------- */

const lofi: Composer = (k, t0) => {
  const r = k.rnd;
  const bpm = 74;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const keys = k.channel({ rev: 0.22, dly: 0.06, lowpass: 3800, pan: -0.12 });
  const lead = k.channel({ rev: 0.32, dly: 0.2, lowpass: 4600, pan: 0.22 });
  const bass = k.channel({ lowpass: 800 });
  const drums = k.channel({ lowpass: 6500, rev: 0.06, gain: 0.85 });
  const hiss = k.channel({ lowpass: 6000 });
  k.air(hiss, t0, { gain: 0.006, freq: 3200, q: 0.35 });

  const prog = [
    chord(41, 57, 60, 64, 67), // Fmaj9
    chord(45, 55, 60, 64, 71), // Am9
    chord(38, 53, 57, 60, 64), // Dm9
    chord(46, 57, 60, 62, 65), // Bbmaj9
    chord(43, 53, 58, 62, 69), // Gm9
    chord(45, 55, 60, 64, 67), // Am7
    chord(46, 57, 60, 62, 65), // Bbmaj9
    chord(36, 53, 58, 62, 67), // C9sus4
  ];
  const sc = scale(5, PENTATONIC, 67, 86);
  const comps: [number, number, number][][] = [
    [[0, 2.8, 1]],
    [
      [0, 1.4, 1],
      [1.5, 1.2, 0.75],
      [3, 0.8, 0.6],
    ],
    [
      [0, 0.9, 0.9],
      [2.5, 1.4, 0.8],
    ],
  ];
  const sw = 0.14;
  let melody = sectionMelody(r, 4, 2, 0.32, sc.length);

  return {
    bpm,
    level: 0.85,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const next = prog[(i + 1) % prog.length] as Chord;
      const at = (beat: number) => t + swing(beat, sw) * b + jitter(r);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.32, sc.length);
      }

      for (const [beat, len, v] of pick(r, comps)) {
        c.notes.forEach((m, j) => {
          k.ep(keys, at(beat) + j * 0.014, m, len * b, (0.42 + r() * 0.16) * v);
        });
      }

      k.bass(bass, at(0), c.bass, 1.6 * b, 0.75);
      k.bass(bass, at(2.5), chance(r, 0.5) ? c.bass + 7 : c.bass, 0.8 * b, 0.6);
      if (chance(r, 0.5)) {
        k.bass(bass, at(3.5), next.bass + pick(r, [-1, 1, 2]), 0.4 * b, 0.5);
      }

      if (i >= 2) {
        k.kick(drums, at(0), 0.7);
        k.kick(drums, at(2.5), 0.5);
        if (chance(r, 0.3)) {
          k.kick(drums, at(1.75), 0.32);
        }
        k.brush(drums, at(1), 0.55, chance(r, 0.3));
        k.brush(drums, at(3), 0.55, chance(r, 0.3));
        for (let e = 0; e < 8; e++) {
          if (chance(r, 0.9)) {
            k.hat(
              drums,
              at(e / 2),
              e % 2 ? 0.22 + r() * 0.08 : 0.32 + r() * 0.1
            );
          }
        }
      }

      if (Math.floor(i / 8) % 2 === 1) {
        const tones = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, tones) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            k.ep(lead, at(n.at), m, n.len * b * 0.9, 0.5 + r() * 0.15, {
              gain: 0.07,
            });
          }
        }
      }
    },
  };
};

export const PIECES: Record<MusicSeason, Composer> = {
  default: lofi,
  christmas,
  halloween,
  newyear,
  lunarnewyear: lunar,
  valentines,
  easter,
};
