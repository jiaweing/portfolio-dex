/* Reading a carol: its tune and chords, written as short strings in
   ./carols, become the notes and chords the Christmas piece plays, laid out
   bar by bar with a short lead-in before the tune and a held ending after. */

import { type Chord, chord } from "./theory";

export interface Carol {
  name: string;
  bpm: number;
  /** Beats in a bar */
  beats: 3 | 4;
  /** Semitones up from the written key, C major or A minor */
  shift: number;
  /** Sleigh bell shakes in a beat: 0 for only the first beat of the bar */
  bells: 0 | 1 | 2;
  tune: string;
  chords: string;
}

export interface TuneNote {
  /** Beats from the first full bar, so an upbeat's notes fall before zero */
  at: number;
  /** Length in beats */
  len: number;
  /** MIDI note */
  m: number;
}

const STEPS: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** One note or rest: accidental, letter, octave marks, then its length */
const NOTE = /([\^_]?)([A-Ga-gz])([,']*)(\d*)(\/?)(\d*)/g;

const bars = (score: string) =>
  score
    .split("|")
    .map((bar) => bar.trim())
    .filter(Boolean);

function pitch(accidental: string, letter: string, marks: string) {
  const upper = letter.toUpperCase();
  let m = 60 + (STEPS[upper] ?? 0) + (letter === upper ? 0 : 12);
  if (accidental === "^") {
    m += 1;
  } else if (accidental === "_") {
    m -= 1;
  }
  for (const mark of marks) {
    m += mark === "," ? -12 : 12;
  }
  return m;
}

function beatsLong(count: string, slash: string, under: string) {
  const n = count ? Number(count) : 1;
  if (!slash) {
    return n;
  }
  return n / (under ? Number(under) : 2);
}

/** A carol's tune as notes, with how many full bars it runs for */
export function readTune(carol: Carol) {
  const written = bars(carol.tune);
  const notes: TuneNote[] = [];
  let at = 0;
  let upbeat = 0;
  written.forEach((bar, i) => {
    const from = at;
    for (const [
      ,
      accidental,
      letter,
      marks,
      count,
      slash,
      under,
    ] of bar.matchAll(NOTE)) {
      const len = beatsLong(count ?? "", slash ?? "", under ?? "");
      if (letter && letter !== "z") {
        notes.push({
          at,
          len,
          m: pitch(accidental ?? "", letter, marks ?? "") + carol.shift,
        });
      }
      at += len;
    }
    if (i === 0 && at - from < carol.beats) {
      upbeat = at - from;
    }
  });
  for (const n of notes) {
    n.at -= upbeat;
  }
  return { notes, upbeat, bars: written.length - (upbeat > 0 ? 1 : 0) };
}

const QUALITIES: Record<string, number[]> = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  "7": [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
};
const SYMBOL = /^([A-G])(m7|m|7)?$/;
const SPACES = /\s+/;

/** The lowest note with this pitch class from `floor` up */
const from = (floor: number, pc: number) =>
  floor + ((((pc - floor) % 12) + 12) % 12);

/** A chord symbol such as G7 or Am, voiced close around the G below middle C */
function readChord(symbol: string, shift: number): Chord {
  const [, letter = "C", quality = ""] = SYMBOL.exec(symbol) ?? [];
  const root = (STEPS[letter] ?? 0) + shift;
  const tones = (QUALITIES[quality] ?? []).map((step) => from(55, root + step));
  return chord(from(34, root), ...tones.sort((a, b) => a - b));
}

/** A carol's chords: for each bar, the chords it moves through */
export const readChords = (carol: Carol) =>
  bars(carol.chords).map((bar) =>
    bar.split(SPACES).map((symbol) => readChord(symbol, carol.shift))
  );

/** The beat each of a bar's `count` chords starts on, then the bar's end */
export function chordBeats(count: number, beats: number) {
  if (beats === 3 && count === 2) {
    return [0, 2, 3];
  }
  return Array.from({ length: count + 1 }, (_, i) => (i * beats) / count);
}

/** Bars of lead-in before the tune, and of held ending after it */
export const LEAD_IN = 2;
export const ENDING = 2;

export interface CarolNote {
  /** Beats into its bar */
  at: number;
  len: number;
  m: number;
}

export interface CarolBar {
  part: "lead-in" | "tune" | "ending";
  /** Which bar of its part this is, from 0 */
  index: number;
  /** The fuller half of the arrangement */
  full: boolean;
  chords: Chord[];
  notes: CarolNote[];
}

export interface CarolScore {
  carol: Carol;
  bars: CarolBar[];
}

/**
 * A carol laid out to play: two bars of lead-in on its first chord, the tune
 * (twice when it is short, the second time fuller; once when it is long,
 * filling out halfway), then two bars on its last chord. An upbeat is played
 * at the end of the bar before.
 */
export function arrange(carol: Carol): CarolScore {
  const tune = readTune(carol);
  const chords = readChords(carol);
  const passes = tune.bars <= 19 ? 2 : 1;
  const first = chords[0]?.slice(0, 1) ?? [];
  const last = chords.at(-1)?.slice(-1) ?? first;
  const out: CarolBar[] = [];
  for (let i = 0; i < LEAD_IN; i++) {
    out.push({
      part: "lead-in",
      index: i,
      full: false,
      chords: first,
      notes: [],
    });
  }
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i < tune.bars; i++) {
      out.push({
        part: "tune",
        index: i,
        full: passes > 1 ? pass === 1 : i >= Math.floor(tune.bars / 2),
        chords: chords[i] ?? last,
        notes: [],
      });
    }
  }
  for (let i = 0; i < ENDING; i++) {
    out.push({ part: "ending", index: i, full: true, chords: last, notes: [] });
  }
  for (let pass = 0; pass < passes; pass++) {
    for (const n of tune.notes) {
      const at = (LEAD_IN + pass * tune.bars) * carol.beats + n.at;
      const bar = Math.floor(at / carol.beats);
      out[bar]?.notes.push({ at: at - bar * carol.beats, len: n.len, m: n.m });
    }
  }
  return { carol, bars: out };
}
