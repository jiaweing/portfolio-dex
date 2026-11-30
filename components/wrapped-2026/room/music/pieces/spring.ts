/* The pieces for the start of the year: Lunar New Year, Valentine's and
   Easter. */

import {
  type Chord,
  type Composer,
  chance,
  chord,
  clamp,
  figure,
  jitter,
  MAJOR,
  PENTATONIC,
  pcs,
  pick,
  scale,
  sectionMelody,
  snap,
  spread,
  swing,
} from "./theory";

/* ---------- Lunar New Year: zither, fiddle, gongs, pentatonic ---------- */

export const lunar: Composer = (k) => {
  const r = k.rnd;
  const bpm = 70;
  const b = 60 / bpm;
  k.setDelay(b);
  const zheng = k.channel({ rev: 0.34, dly: 0.1, pan: -0.2 });
  const erhu = k.channel({ rev: 0.4, dly: 0.08, pan: 0.22 });
  const drone = k.channel({ lowpass: 560, rev: 0.3 });
  const gong = k.channel({ rev: 0.5 });
  const perc = k.channel({ rev: 0.22, gain: 0.8 });
  const cym = k.channel({ rev: 0.5, highpass: 2500 });

  const sc = scale(2, PENTATONIC, 38, 88);
  const roots = [50, 45, 47, 50]; // D, A, B, D: one per four bars
  const mel = scale(2, PENTATONIC, 62, 86);
  let melody = sectionMelody(r, 4, 2, 0.38, mel.length);
  let slow = sectionMelody(r, 4, 1, 0.5, mel.length);
  const roll = figure(r, 8, 5, 0.2);
  let lastErhu: number | undefined;

  return {
    bpm,
    level: 1.1,
    beats: 4,
    bar(i, t) {
      const at = (bt: number) => t + bt * b + jitter(r, 0.012);
      const root = roots[Math.floor(i / 4) % roots.length] as number;
      const ri = sc.indexOf(root);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.38, mel.length);
        slow = sectionMelody(r, 4, 1, 0.5, mel.length);
        k.gong(gong, at(0), 98, { gain: 0.04, decay: 7 });
      }
      if (i % 4 === 0) {
        k.pad(drone, t, [root - 12, root - 5], 16 * b, {
          type: "triangle",
          cutoff: 560,
          attack: 2.5,
          release: 3,
          gain: 0.028,
        });
        // A sweep up the strings into the phrase
        for (let s = 0; s < 8; s++) {
          const m = sc[ri + s];
          if (m !== undefined) {
            k.pluck(zheng, at(0) + s * 0.05, m, {
              gain: 0.02 + s * 0.004,
              decay: 1.2,
            });
          }
        }
      }

      k.pluck(zheng, at(0), root - 12, { gain: 0.07, decay: 2.6 });
      if (chance(r, 0.6)) {
        k.pluck(zheng, at(2), root - 5, { gain: 0.05, decay: 2 });
      }
      roll.forEach((off, p) => {
        if (off === null || p === 0) {
          return;
        }
        const m = sc[ri + off];
        if (m !== undefined) {
          k.pluck(zheng, at(p / 2), m, { gain: 0.03, decay: 1.4 });
        }
      });

      const fiddle = Math.floor(i / 8) % 2 === 1;
      if (fiddle) {
        for (const n of slow(i % 8)) {
          const m = mel[n.idx];
          if (m === undefined) {
            continue;
          }
          const from =
            lastErhu !== undefined && Math.abs(lastErhu - m) <= 5
              ? lastErhu
              : m - 2;
          k.bowed(erhu, at(n.at), m, n.len * b * 0.95, { from, gain: 0.04 });
          lastErhu = m;
        }
      } else {
        lastErhu = undefined;
        for (const n of melody(i % 8)) {
          const m = mel[n.idx];
          if (m === undefined) {
            continue;
          }
          const held = n.len >= 1;
          const below = mel.includes(m - 2);
          k.pluck(zheng, at(n.at), m, {
            gain: 0.055,
            decay: held ? 2.2 : 1.5,
            from: held && below && chance(r, 0.4) ? -2 : undefined,
            bend: held && !below && chance(r, 0.25) ? -1 : undefined,
            bendAt: 0.35,
          });
        }
      }

      k.block(perc, at(0), 88, 0.4);
      if (chance(r, 0.6)) {
        k.block(perc, at(2.5), 93, 0.25);
      }
      if (i % 2 === 1) {
        k.bell(cym, at(0), 98, {
          ratio: 2.76,
          index: 0.6,
          decay: 1.4,
          gain: 0.012,
        });
      }
    },
  };
};

/* ---------- Valentine's: warm tremolo electric piano ---------- */

export const valentines: Composer = (k) => {
  const r = k.rnd;
  const bpm = 66;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const keys = k.channel({
    trem: { rate: 4.2, depth: 0.22 },
    rev: 0.3,
    dly: 0.08,
    lowpass: 4800,
  });
  const lead = k.channel({
    trem: { rate: 4.2, depth: 0.15 },
    rev: 0.4,
    dly: 0.24,
    pan: 0.25,
  });
  const pad = k.channel({ rev: 0.5, lowpass: 1500 });
  const bass = k.channel({ lowpass: 700 });
  const drums = k.channel({ lowpass: 6000, rev: 0.08, gain: 0.7 });
  const spark = k.channel({ rev: 0.6, highpass: 2500, dly: 0.2 });

  const prog = [
    chord(37, 53, 56, 60, 63), // Dbmaj9
    chord(34, 53, 56, 60, 61), // Bbm9
    chord(39, 54, 58, 61, 65), // Ebm9
    chord(32, 54, 58, 61, 65), // Ab13sus
    chord(42, 53, 58, 61, 68), // Gbmaj9
    chord(41, 51, 56, 60, 63), // Fm7
    chord(39, 54, 58, 61, 65), // Ebm9
    chord(44, 54, 56, 60, 63), // Ab7
  ];
  const sc = scale(1, [0, 2, 4, 7, 9, 11], 68, 87);
  const sw = 0.1;
  let melody = sectionMelody(r, 4, 2, 0.24, sc.length);

  return {
    bpm,
    level: 0.85,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const next = prog[(i + 1) % prog.length] as Chord;
      const at = (bt: number) => t + swing(bt, sw) * b + jitter(r, 0.01);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.24, sc.length);
      }

      c.notes.forEach((m, j) => {
        k.ep(keys, at(0) + j * 0.022, m, 3.2 * b, 0.42 + r() * 0.12);
      });
      if (chance(r, 0.5)) {
        c.notes.slice(1).forEach((m, j) => {
          k.ep(keys, at(2.5) + j * 0.02, m, 1.3 * b, 0.32 + r() * 0.1);
        });
      }
      k.pad(pad, t, c.notes, 4 * b, {
        type: "triangle",
        gain: 0.012,
        attack: 1,
        release: 1.6,
        cutoff: 1400,
      });

      k.bass(bass, at(0), c.bass, 2.4 * b, 0.7);
      k.bass(bass, at(3), next.bass + pick(r, [-1, 2, -2]), 0.8 * b, 0.45);

      if (i >= 4) {
        k.kick(drums, at(0), 0.55);
        k.kick(drums, at(2.5), 0.4);
        k.brush(drums, at(1), 0.38, true);
        k.brush(drums, at(3), 0.38, true);
        for (let e = 0; e < 8; e++) {
          if (chance(r, 0.6)) {
            k.hat(drums, at(e / 2), 0.15 + r() * 0.1);
          }
        }
      }

      if (Math.floor(i / 8) % 2 === 1) {
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            k.ep(lead, at(n.at), m, n.len * b * 0.95, 0.5 + r() * 0.12, {
              gain: 0.075,
            });
          }
        }
      } else if (i % 2 === 1) {
        k.bell(spark, at(pick(r, [1.5, 2, 3])), pick(r, spread(c, 24)), {
          ratio: 4,
          index: 0.8,
          decay: 1.6,
          gain: 0.016,
        });
      }
    },
  };
};

/* ---------- Easter: marimba, a breathy flute, birds outside ---------- */

export const easter: Composer = (k) => {
  const r = k.rnd;
  const bpm = 96;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const mar = k.channel({ rev: 0.24, dly: 0.05, pan: -0.15 });
  const low = k.channel({ rev: 0.2, pan: 0.08 });
  const flute = k.channel({ rev: 0.42, dly: 0.14, pan: 0.2 });
  const birds = k.channel({ rev: 0.45, highpass: 1500, dly: 0.1 });
  const pad = k.channel({ rev: 0.5, lowpass: 1700 });
  const shake = k.channel({ gain: 0.7, rev: 0.1 });

  const prog = [
    chord(43, 55, 57, 59, 62), // Gadd9
    chord(36, 52, 55, 60, 62), // Cadd9
    chord(40, 55, 59, 62, 64), // Em7
    chord(38, 55, 57, 62, 64), // D9sus4
    chord(45, 55, 60, 64, 67), // Am7
    chord(41, 53, 57, 60, 67), // Fadd9
    chord(36, 52, 55, 59, 64), // Cmaj7
    chord(38, 54, 57, 62, 66), // D
  ];
  const major = scale(7, MAJOR, 72, 91);
  const mixo = scale(7, [0, 2, 4, 5, 7, 9, 10], 72, 91);
  let melody = sectionMelody(r, 4, 2, 0.34, major.length);
  let fig = figure(r, 8, 8, 0.12);
  let lastFlute: number | undefined;

  return {
    bpm,
    level: 1.4,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const at = (bt: number) => t + bt * b + jitter(r, 0.01);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.34, major.length);
        fig = figure(r, 8, 8, 0.12);
      }

      k.pad(pad, t, c.notes, 4 * b, {
        gain: 0.008,
        attack: 0.8,
        release: 1.4,
        cutoff: 1400,
      });

      const tones = spread(c, 12, 24);
      fig.forEach((ix, p) => {
        if (ix === null) {
          return;
        }
        const m = tones[ix];
        if (m !== undefined) {
          k.marimba(mar, at(p / 2), m, p % 2 ? 0.5 + r() * 0.15 : 0.7);
        }
      });
      if (i % 4 === 3) {
        // A little roll into the next bar
        for (let s = 0; s < 4; s++) {
          const m = tones[clamp(4 + s, 0, tones.length - 1)];
          if (m !== undefined) {
            k.marimba(mar, at(3 + s / 4), m, 0.35 + s * 0.08);
          }
        }
      }
      k.marimba(low, at(0), c.bass + 12, 0.75, { gain: 0.1 });
      k.marimba(low, at(2), c.bass + (chance(r, 0.5) ? 19 : 12), 0.55, {
        gain: 0.1,
      });

      if (Math.floor(i / 8) % 2 === 1) {
        const sc = i % 8 === 5 ? mixo : major;
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m === undefined) {
            continue;
          }
          const from =
            lastFlute !== undefined && Math.abs(lastFlute - m) <= 4
              ? lastFlute
              : undefined;
          k.flute(flute, at(n.at), m, n.len * b * 0.92, { from, gain: 0.045 });
          lastFlute = m;
        }
      } else {
        lastFlute = undefined;
      }

      if (chance(r, i < 4 ? 0.7 : 0.4)) {
        k.bird(birds, at(r() * 3.5));
      }

      if (i >= 2) {
        for (let e = 0; e < 8; e++) {
          k.shaker(shake, at(e / 2), e % 2 ? 0.3 : 0.15);
        }
      }
    },
  };
};
