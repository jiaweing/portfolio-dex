/* How a track is put together. A track only says how to play one bar; the
   player here decides everything bigger: an 8 bar section at a time, each
   with its own chord progression, energy and tune idea, so a long visit
   keeps changing without ever sounding like a different song. */

import type { Kit } from "./kit";
import {
  type Chord,
  chance,
  degree,
  type Motif,
  makeMotif,
  pcsOf,
  pick,
  type Rng,
  snap,
  vary,
} from "./theory";

export type Phase = "dawn" | "day" | "dusk" | "night";

/** A tune everyone knows and nobody owns, as [semitones, 16ths]; null rests */
export interface Quote {
  name: string;
  notes: readonly (readonly [number | null, number])[];
  /** One chord per bar, which also sets how many bars the quote takes */
  chords: readonly Chord[];
}

export interface Bar {
  /** Start, in audio context seconds */
  t: number;
  /** Seconds per beat */
  spb: number;
  beats: number;
  /** 16th steps in the bar */
  steps: number;
  /** Bars since the track started */
  index: number;
  /** Bar within the current section */
  pos: number;
  section: number;
  sectionBars: number;
  chord: Chord;
  next: Chord;
  /** The key's root, as a MIDI note around the third octave */
  root: number;
  scale: readonly number[];
  /** 0 to 1, for this section: how much is playing */
  energy: number;
  /** From the time of day: 1 by day, lower at night */
  density: number;
  phase: Phase;
  motif: Motif;
  /** A known tune being played this section, if any */
  quote: Quote | null;
  rng: Rng;
  /** When a 16th step lands, with the track's swing */
  at: (step: number) => number;
}

export interface TrackDef {
  name: string;
  bpm: number;
  beats?: number;
  /** Lateness of every second 16th, as a share of a 16th */
  swing?: number;
  root: number;
  scale: readonly number[];
  progressions: readonly (readonly Chord[])[];
  barsPerChord?: number;
  motif?: { density?: number; span?: number; grid?: number };
  /** Known tunes the track may play now and then */
  quotes?: readonly Quote[];
  /** Brightness of the tone filter by day, in Hz */
  tone: number;
  /** Level of the record dust */
  dust: number;
  /** Overall level, to even the tracks out */
  level: number;
  bar: (k: Kit, b: Bar) => void;
}

const PHASE_TEMPO: Record<Phase, number> = {
  dawn: 0.96,
  day: 1,
  dusk: 0.95,
  night: 0.88,
};
const PHASE_DENSITY: Record<Phase, number> = {
  dawn: 0.85,
  day: 1,
  dusk: 0.85,
  night: 0.65,
};
export const PHASE_TONE: Record<Phase, number> = {
  dawn: 0.75,
  day: 1,
  dusk: 0.62,
  night: 0.4,
};

/** Hands out bars one after another, planning a section at a time */
export class Arranger {
  private section = -1;
  private chords: Chord[] = [];
  private energy = 0.35;
  private motif: Motif = [];
  private quote: Quote | null = null;
  private lastQuote = -9;
  private pos = 0;
  private index = 0;
  private readonly def: TrackDef;
  private readonly rng: Rng;

  constructor(def: TrackDef, rng: Rng) {
    this.def = def;
    this.rng = rng;
  }

  /** Now and then, a known tune instead of a new idea */
  private pickQuote() {
    const quotes = this.def.quotes ?? [];
    const due = this.section >= 2 && this.section - this.lastQuote > 2;
    if (quotes.length === 0 || !due || !chance(this.rng, 0.35)) {
      return null;
    }
    this.lastQuote = this.section;
    return pick(this.rng, quotes);
  }

  /** Start quiet, then wander, with a breather every so often */
  private nextEnergy() {
    if (this.section === 0) {
      return 0.35;
    }
    if (this.section % 5 === 4) {
      return 0.25;
    }
    const options = [0.5, 0.7, 0.9].filter(
      (e) => Math.abs(e - this.energy) > 0.05
    );
    return pick(this.rng, options);
  }

  private fillChords() {
    const per = this.def.barsPerChord ?? 1;
    const chords: Chord[] = [];
    while (chords.length < 8) {
      for (const c of pick(this.rng, this.def.progressions)) {
        for (let i = 0; i < per; i++) {
          chords.push(c);
        }
      }
    }
    return chords.slice(0, 8);
  }

  private plan() {
    const { rng } = this;
    this.section += 1;
    this.pos = 0;
    this.quote = this.pickQuote();
    if (this.quote) {
      this.chords = [...this.quote.chords];
      this.energy = 0.55;
      return;
    }
    this.chords = this.fillChords();
    this.energy = this.nextEnergy();
    const stepsPerBar = (this.def.beats ?? 4) * 4;
    this.motif =
      this.motif.length > 0 && chance(rng, 0.4)
        ? vary(rng, this.motif)
        : makeMotif(rng, { bars: 2, stepsPerBar, ...this.def.motif });
  }

  next(t: number, phase: Phase): Bar {
    if (this.section < 0 || this.pos >= this.chords.length) {
      this.plan();
    }
    const { def } = this;
    const beats = def.beats ?? 4;
    const spb = 60 / (def.bpm * PHASE_TEMPO[phase]);
    const step = spb / 4;
    const swing = def.swing ?? 0;
    const pos = this.pos;
    const bar: Bar = {
      t,
      spb,
      beats,
      steps: beats * 4,
      index: this.index,
      pos,
      section: this.section,
      sectionBars: this.chords.length,
      chord: this.chords[pos] as Chord,
      next: (this.chords[pos + 1] ?? this.chords[0]) as Chord,
      root: def.root,
      scale: def.scale,
      energy: this.energy,
      density: PHASE_DENSITY[phase],
      phase,
      motif: this.motif,
      quote: this.quote,
      rng: this.rng,
      at: (s) => t + s * step + (s % 2 === 1 ? swing * step : 0),
    };
    this.pos += 1;
    this.index += 1;
    return bar;
  }
}

/* ---------- Helpers the tracks share ---------- */

/** The chord's notes, `oct` octaves above the key root */
export const voicing = (b: Bar, oct = 0, chord = b.chord) =>
  chord.tones.map((s) => b.root + 12 * oct + s);

export const bassNote = (b: Bar, chord = b.chord) => b.root - 12 + chord.bass;

type Play = (midi: number, t: number, len: number) => void;

function playQuote(b: Bar, quote: Quote, oct: number, play: Play) {
  const step = b.spb / 4;
  const from = b.pos * b.steps;
  const to = from + b.steps;
  let at = 0;
  for (const [semi, len] of quote.notes) {
    if (at >= to) {
      return;
    }
    if (semi !== null && at >= from) {
      play(b.root + 12 * oct + semi, b.at(at - from), len * step);
    }
    at += len;
  }
}

function playMotif(b: Bar, oct: number, play: Play) {
  const step = b.spb / 4;
  const half = (b.pos % 2) * b.steps;
  const pcs = pcsOf(voicing(b));
  for (const n of b.motif) {
    const s = n.step - half;
    if (s < 0 || s >= b.steps) {
      continue;
    }
    const midi = degree(b.root + 12 * oct, b.scale, n.deg);
    play(s % 8 === 0 ? snap(midi, pcs) : midi, b.at(s), n.len * step);
  }
}

/** The tune for this bar: the quote if there is one, else the motif */
export function tune(b: Bar, oct: number, play: Play) {
  if (b.quote) {
    playQuote(b, b.quote, oct, play);
  } else {
    playMotif(b, oct, play);
  }
}
