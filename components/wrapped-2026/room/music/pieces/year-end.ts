/* The pieces for the end of the year: Christmas, Halloween and New Year. */

import {
  type Chord,
  type Composer,
  chance,
  chord,
  figure,
  HARMONIC_MINOR,
  jitter,
  LYDIAN,
  MAJOR,
  pcs,
  pick,
  scale,
  sectionMelody,
  snap,
  spread,
} from "./theory";

/* ---------- Christmas: celesta, sleigh-bell shimmer, a soft waltz ---------- */

export const christmas: Composer = (k) => {
  const r = k.rnd;
  const bpm = 84;
  const b = 60 / bpm;
  k.setDelay(b * 1.5);
  const cel = k.channel({ rev: 0.38, dly: 0.14, pan: 0.18 });
  const lead = k.channel({ rev: 0.45, dly: 0.24, pan: -0.15 });
  const pad = k.channel({ rev: 0.5, lowpass: 2200 });
  const bass = k.channel({ lowpass: 700, rev: 0.1 });
  const bells = k.channel({ highpass: 3500, rev: 0.4, gain: 0.8 });
  const chime = k.channel({ rev: 0.6, dly: 0.2 });

  const prog = [
    chord(38, 54, 57, 61, 64), // Dmaj9
    chord(35, 54, 57, 62, 64), // Bm7(11)
    chord(31, 59, 61, 62, 66), // Gmaj7(#11)
    chord(33, 52, 54, 59, 62), // A6sus
    chord(40, 54, 55, 59, 62), // Em9
    chord(42, 52, 57, 61, 64), // F#m7
    chord(43, 54, 57, 59, 62), // Gmaj9
    chord(45, 50, 52, 55, 57), // A7sus4
  ];
  const major = scale(2, MAJOR, 74, 93);
  const lydian = scale(2, LYDIAN, 74, 93);
  let melody = sectionMelody(r, 3, 2, 0.3, major.length);
  let fig = figure(r, 6, 8, 0.15);

  return {
    bpm,
    level: 1.15,
    beats: 3,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const at = (beat: number) => t + beat * b + jitter(r);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 3, 2, 0.3, major.length);
        fig = figure(r, 6, 8, 0.15);
        k.bell(chime, at(0), pick(r, [74, 81, 78]), {
          ratio: 1.41,
          index: 1.6,
          decay: 4.5,
          gain: 0.028,
          bright: 0.3,
        });
      }

      k.pad(pad, t, c.notes, 3 * b, {
        gain: 0.011,
        attack: 0.9,
        release: 1.6,
        cutoff: 1500,
      });
      k.bass(bass, at(0), c.bass, 0.8 * b, 0.6);
      if (chance(r, 0.5)) {
        k.bass(bass, at(2), c.bass + 7, 0.6 * b, 0.4);
      }

      const tones = spread(c, 12, 24);
      fig.forEach((ix, p) => {
        if (ix === null) {
          return;
        }
        const m = tones[ix];
        if (m !== undefined) {
          k.bell(cel, at(p / 2), m, {
            ratio: 4,
            index: 1.1,
            decay: 1.3,
            gain: p === 0 ? 0.036 : 0.026,
          });
        }
      });

      for (let beat = 0; beat < 3; beat++) {
        k.jingle(bells, at(beat), beat === 0 ? 0.32 : 0.16 + r() * 0.08);
      }
      if (i % 4 === 3) {
        // A slow shake that swells and fades over the bar's end
        for (let s = 0; s < 10; s++) {
          const v = Math.sin((s / 9) * Math.PI) * 0.35 + 0.06;
          k.jingle(bells, at(1 + s * 0.2), v, 0.04);
        }
      }

      if (Math.floor(i / 8) % 2 === 1) {
        const sc = i % 8 === 0 || i % 8 === 2 ? lydian : major;
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            k.bell(lead, at(n.at), m, {
              ratio: 4,
              index: 0.9,
              decay: 1.9,
              gain: 0.05,
            });
          }
        }
      }
    },
  };
};

/* ---------- Halloween: a minor-key music box over low drones ---------- */

export const halloween: Composer = (k, t0) => {
  const r = k.rnd;
  const bpm = 62;
  const b = 60 / bpm;
  k.setDelay(b * 1.5);
  const box = k.channel({ rev: 0.5, dly: 0.2, pan: 0.12 });
  const drone = k.channel({
    lowpass: 320,
    rev: 0.25,
    trem: { rate: 0.17, depth: 0.3 },
  });
  const dark = k.channel({ lowpass: 650, rev: 0.4 });
  const wind = k.channel({ gain: 1 });
  const low = k.channel({ rev: 0.65 });
  const ghost = k.channel({ rev: 0.7, dly: 0.3 });
  k.air(wind, t0, {
    gain: 0.014,
    freq: 650,
    q: 2.5,
    sweep: { rate: 0.05, depth: 420 },
  });

  const prog = [
    chord(38, 53, 57, 62), // Dm
    chord(36, 53, 57, 62), // Dm/C
    chord(34, 53, 57, 62), // Bbmaj7
    chord(33, 49, 55, 58), // A7(b9)
    chord(31, 50, 55, 58), // Gm
    chord(29, 53, 57, 62), // Dm/F
    chord(39, 50, 55, 58), // Ebmaj7
    chord(33, 49, 55, 57), // A7
  ];
  const sc = scale(2, HARMONIC_MINOR, 74, 96);
  let melody = sectionMelody(r, 3, 2, 0.42, sc.length);
  let fig = figure(r, 6, 6, 0.12);

  return {
    bpm,
    level: 1.1,
    beats: 3,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      // A music box that is not quite in time, or quite in tune
      const at = (beat: number) => t + beat * b + jitter(r, 0.04);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 3, 2, 0.42, sc.length);
        fig = figure(r, 6, 6, 0.12);
        k.kick(low, at(0), 0.5);
        k.gong(low, at(0), 55, { gain: 0.03, decay: 7 });
      }
      if (i % 2 === 0) {
        k.pad(drone, t, [26, 33], 6 * b, {
          type: "triangle",
          cutoff: 300,
          attack: 2.2,
          release: 2.6,
          gain: 0.06,
          cents: 5,
        });
      }
      k.pad(
        dark,
        t,
        c.notes.map((n) => n - 12),
        3 * b,
        { cutoff: 520, gain: 0.009, attack: 1, release: 1.8 }
      );

      const box2 = (m: number, when: number, gain: number) =>
        k.bell(box, when, m, {
          ratio: 5.43,
          index: 0.55,
          bright: 0.03,
          decay: 1.7,
          gain,
          cents: (r() - 0.5) * 22,
        });

      const melodic = Math.floor(i / 8) % 2 === 1;
      const tones = spread(c, 24, 36).filter((m) => m < 98);
      fig.forEach((ix, p) => {
        if (ix === null || (melodic && p % 2 === 1)) {
          return;
        }
        const m = tones[ix];
        if (m !== undefined) {
          box2(m, at(p / 2), melodic ? 0.018 : 0.03);
        }
      });
      if (melodic) {
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            box2(m, at(n.at), 0.04);
          }
        }
      }

      if (i % 4 === 2 && chance(r, 0.45)) {
        const from = pick(r, [79, 81, 84]);
        k.whistle(ghost, at(0.5), from, from - pick(r, [3, 5, 7]), 4.2, {
          gain: 0.011,
          pan: r() * 1.2 - 0.6,
        });
      }
      if (i % 8 === 4) {
        k.bell(low, at(0), 50, {
          ratio: 1.41,
          index: 2,
          decay: 5,
          gain: 0.03,
          bright: 0.4,
        });
      }
    },
  };
};

/* ---------- New Year: sparkly arpeggios, a soft pulse ---------- */

export const newyear: Composer = (k) => {
  const r = k.rnd;
  const bpm = 104;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const arp = k.channel({ rev: 0.22, dly: 0.32 });
  const pad = k.channel({ rev: 0.4, lowpass: 3200 });
  const spark = k.channel({ rev: 0.5, dly: 0.4, highpass: 1800 });
  const bass = k.channel({ lowpass: 480 });
  const beat = k.channel({ lowpass: 9000, rev: 0.05, gain: 0.75 });

  const prog = [
    chord(33, 56, 59, 61, 64), // Amaj9
    chord(37, 56, 59, 64, 68), // C#m7
    chord(30, 52, 57, 61, 68), // F#m9
    chord(38, 54, 57, 61, 64), // Dmaj9
    chord(35, 57, 61, 62, 66), // Bm9
    chord(40, 57, 59, 62, 64), // E7sus4
    chord(38, 56, 57, 61, 66), // Dmaj7(#11)
    chord(40, 56, 59, 61, 64), // E6
  ];
  const shapes = ["up", "updown", "walk"] as const;
  let shape: (typeof shapes)[number] = "up";
  let walk = figure(r, 16, 8, 0);

  return {
    bpm,
    level: 0.85,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const at = (bt: number) => t + bt * b + jitter(r, 0.006);
      if (i % 8 === 0) {
        shape = pick(r, shapes);
        walk = figure(r, 16, 8, 0);
      }

      k.pad(pad, t, c.notes, 4 * b, {
        gain: 0.01,
        attack: 0.6,
        release: 1.2,
        cutoff: 900 + (i % 8) * 220,
      });

      const tones = spread(c, 12, 24);
      for (let s = 0; s < 16; s++) {
        let ix: number;
        if (shape === "up") {
          ix = s % 8;
        } else if (shape === "updown") {
          const p = s % 14;
          ix = p < 8 ? p : 14 - p;
        } else {
          ix = walk[s] ?? 0;
        }
        const m = tones[ix];
        if (m !== undefined) {
          k.arp(arp, at(s / 4), m, s % 4 === 0 ? 0.85 : 0.5 + r() * 0.2, {
            gain: 0.022,
            cutoff: 2200 + (i % 8) * 150,
          });
        }
      }

      const sparks = 2 + Math.floor(r() * 3);
      for (let s = 0; s < sparks; s++) {
        const m = pick(
          r,
          spread(c, 24, 36).filter((n) => n < 100)
        );
        k.bell(spark, at(Math.floor(r() * 16) / 4), m, {
          ratio: 4,
          index: 1.4,
          decay: 0.9,
          gain: 0.016,
          pan: r() * 1.4 - 0.7,
        });
      }

      for (let e = 0; e < 8; e++) {
        k.bass(
          bass,
          at(e / 2),
          c.bass + (e % 2 && chance(r, 0.25) ? 12 : 0),
          0.38 * b,
          e % 2 ? 0.4 : 0.55
        );
      }

      if (i >= 4) {
        for (let q = 0; q < 4; q++) {
          k.kick(beat, at(q), 0.42);
          k.hat(beat, at(q + 0.5), 0.3, true);
        }
        k.brush(beat, at(1), 0.4);
        k.brush(beat, at(3), 0.4);
        for (let s = 0; s < 8; s++) {
          k.shaker(beat, at(s / 2 + 0.25), 0.22);
        }
      }
    },
  };
};
