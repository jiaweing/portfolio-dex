/* The shapes of the room's sounds: the cues, and the tones and hisses every
   cue is made of. */

export type Wave = OscillatorType;

/** What a press on a gadget sounds like */
export type Cue =
  | "keys"
  | "mouseClick"
  | "chime"
  | "rustle"
  | "clink"
  | "page"
  | "slide"
  | "creak"
  | "blip"
  | "thud"
  | "knob"
  | "puff"
  | "dance"
  | "floatUp"
  | "landing"
  | "knockBack"
  | "grow"
  | "zap"
  | "squeak"
  | "deskFanOn"
  | "deskFanOff"
  | "bigFanOn"
  | "bigFanOff"
  | "smallFanOn"
  | "smallFanOff"
  | "airconOn"
  | "airconOff"
  | "lampOn"
  | "lampOff"
  | "lavaOn"
  | "lavaOff"
  | "arcade"
  | "hubOn"
  | "hubOff"
  | "switchOn"
  | "switchOff"
  | "speaker"
  | "shutter"
  | "gimbal"
  | "pc"
  | "monitors"
  | "screen"
  | "tv"
  | "phone"
  | "mic"
  | "neon"
  | "curtainsOpen"
  | "curtainsShut";

export interface Tone {
  freq: number;
  /** Where the pitch slides to, over `glide` seconds */
  to?: number;
  glide?: number;
  at?: number;
  len: number;
  wave?: Wave;
  loud: number;
  rise?: number;
  hold?: number;
  /** Takes the edge off a buzzy wave */
  lowpass?: number;
}

export interface Hiss {
  at?: number;
  len: number;
  loud: number;
  filter: BiquadFilterType;
  freq: number;
  /** Where the filter sweeps to, over the whole sound */
  to?: number;
  q?: number;
  rise?: number;
  hold?: number;
  /** A beat in the loudness, like fan blades going past: its rate in beats a
      second at the start and at the end, and how deep it cuts */
  flutter?: [from: number, to: number, depth: number];
}

/** How a cue plays, given the audio context and the time to start */
export type CuePlay = (a: AudioContext, t: number) => void;
