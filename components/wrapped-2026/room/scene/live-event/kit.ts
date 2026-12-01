import type {
  Color,
  Euler,
  Matrix4,
  PointLight,
  Quaternion,
  Vector3,
} from "three";
import type { LiveBeat, LiveName } from "../../live";
import type { Backdrop, SkyLook } from "./backdrop";
import type { Cloud, Rings } from "./fx";
import type { Paper } from "./paper";
import type { Props } from "./props";
import type { LiveFx, LiveStage } from "./types";

/** The event that is playing */
export interface Run {
  name: LiveName;
  at: number;
  /** How long its countdown is, in seconds */
  lead: number;
  /** Timed to the clock: the real moment the countdown reaches nought, in
      milliseconds since 1970. The event keeps to it, slow frames or not. */
  zeroAt?: number;
  /** The year it sees in, for the one that sees a year in */
  year?: number;
  /** Held at this moment, for looking at one frame of it */
  held?: number;
  stopAt: number;
  body: boolean;
  /** How many of its beats have been called out */
  beat: number;
  /** The shot the camera is on: a new one is a cut, not a glide */
  shot: number;
  confetti: boolean;
}

/** What changes while an event plays, shared by the clock and the events */
export interface LiveState {
  run: Run | null;
  glitchAt: number;
  clean: boolean;
}

/** A beat of an event, `at` seconds in: before 0 is the countdown */
export interface Cue extends LiveBeat {
  at: number;
}

/** One event: what createLiveEvents needs to run it */
export interface LiveShow {
  /** What is called out and heard, in order */
  cues: Cue[];
  /** A countdown of its own: how long, what is called out, and what the
      room does meanwhile. Left out, it is the alarm and three, two, one. */
  lead?: number;
  count?: Cue[];
  before?: (T: number, time: number) => void;
  start: (time: number) => void;
  /** `T` is seconds since the countdown ended, and `out` goes 0 to 1 as the
      event is skipped or winds up */
  step: (T: number, time: number, out: number) => void;
  /** After the room has placed its things, so this has the last word */
  late?: (T: number, out: number) => void;
  /** Puts everything back exactly as it was */
  end: (time: number) => void;
}

/** What createLiveEvents makes once and every event uses */
export interface LiveKit {
  s: LiveStage;
  paper: Paper;
  fx: LiveFx;
  saved: { az: number; el: number; size: number; target: Vector3 };
  m4: Matrix4;
  quat: Quaternion;
  turn: Euler;
  pos: Vector3;
  scl: Vector3;
  along: Vector3;
  st: LiveState;
  /** The sky behind the room, and the flash over everything */
  sky: Backdrop;
  /** Bright scraps: sparks, shards, speed lines */
  sparks: Cloud;
  /** Lit lumps: smoke, dust */
  puffs: Cloud;
  rings: Rings;
  /** A coloured light the events move about: fire, the rift, the engines */
  lamp: PointLight;
  /** Everything loose in the room, which the events throw about */
  props: Props;
  /** Screen directions for a camera at this angle: right, up, toward it */
  right: Vector3;
  up: Vector3;
  dir: Vector3;
  basis: (az: number, elDeg: number) => void;
  /** Points the camera. With a new `shot` number it cuts there at once. */
  aim: (
    shot: number,
    az: number,
    elDeg: number,
    size: number,
    x: number,
    y: number,
    z: number
  ) => void;
  /** Paints the sky behind the room for this frame. Left unpainted, the
      page shows as usual. */
  paint: (look: SkyLook, time: number) => void;
  /** Covers the picture in one ink for this frame: white, unless told */
  flash: (amount: number, ink?: Color) => void;
  /** Where a spot in the room is on the picture, in half heights from its
      middle: x across and y up */
  onScreen: (p: Vector3) => [number, number];
  /** Confetti over the room, once an event */
  confetti: () => void;
  /** The room about its own middle: lifted, tipped and squashed */
  pose: (
    x: number,
    y: number,
    z: number,
    rx: number,
    rz: number,
    sx?: number,
    sy?: number,
    sz?: number
  ) => void;
}
