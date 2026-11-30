/* The fans and the screens: sounds shared by more than one cue. */

import type { Voice } from "./voice";

export function createFans(v: Voice) {
  const { click, hiss, tone } = v;

  /* ---------- Fans: a switch, then the motor and the air ---------- */

  interface FanVoice {
    /** The motor's hum at full speed */
    hum: number;
    /** Where the rush of air sits */
    air: number;
    /** Seconds to get up to speed */
    len: number;
    loud: number;
    /** Blade passes a second at full speed */
    blades: number;
  }

  const fanOn = (a: AudioContext, t: number, f: FanVoice) => {
    click(a, t, 0, 2600, 0.05, 0.01);
    click(a, t, 0.028, 1500, 0.03, 0.016);
    tone(a, t, {
      freq: f.hum * 0.35,
      to: f.hum,
      glide: f.len * 0.75,
      at: 0.04,
      len: f.len + 0.25,
      wave: "sawtooth",
      loud: f.loud * 0.45,
      rise: f.len * 0.45,
      hold: f.len * 0.25,
      lowpass: f.hum * 4,
    });
    hiss(a, t, {
      at: 0.05,
      len: f.len + 0.35,
      loud: f.loud,
      filter: "bandpass",
      freq: f.air * 0.4,
      to: f.air,
      q: 0.9,
      rise: f.len * 0.6,
      hold: f.len * 0.2,
      flutter: [2, f.blades, 0.55],
    });
  };

  const fanOff = (a: AudioContext, t: number, f: FanVoice) => {
    click(a, t, 0, 1500, 0.035, 0.016);
    click(a, t, 0.03, 2300, 0.022, 0.01);
    tone(a, t, {
      freq: f.hum,
      to: f.hum * 0.3,
      at: 0.02,
      len: f.len * 1.2,
      wave: "sawtooth",
      loud: f.loud * 0.35,
      rise: 0.03,
      lowpass: f.hum * 4,
    });
    hiss(a, t, {
      at: 0.02,
      len: f.len * 1.3,
      loud: f.loud * 0.75,
      filter: "bandpass",
      freq: f.air,
      to: f.air * 0.3,
      q: 0.9,
      rise: 0.06,
      flutter: [f.blades, 1.5, 0.55],
    });
  };

  const DESK_FAN: FanVoice = {
    hum: 110,
    air: 900,
    len: 1.1,
    loud: 0.045,
    blades: 16,
  };
  const BIG_FAN: FanVoice = {
    hum: 78,
    air: 620,
    len: 1.5,
    loud: 0.05,
    blades: 11,
  };
  const SMALL_FAN: FanVoice = {
    hum: 180,
    air: 1500,
    len: 0.7,
    loud: 0.034,
    blades: 24,
  };

  /* ---------- Screens: a click, the tube waking, a faint whine ---------- */

  /** `size` runs from a small screen at about 0.8 to the TV at 1.4 */
  const screenOn = (a: AudioContext, t: number, size: number) => {
    click(a, t, 0, 2200 / size, 0.035, 0.012);
    // The tube charging: a low swell that lifts a little
    tone(a, t, {
      freq: 48 / size,
      to: 82 / size,
      glide: 0.18,
      at: 0.02,
      len: 0.42,
      loud: 0.045,
      rise: 0.05,
    });
    hiss(a, t, {
      at: 0.03,
      len: 0.24,
      loud: 0.007,
      filter: "highpass",
      freq: 4200,
      rise: 0.01,
    });
    tone(a, t, {
      freq: 6600 / Math.sqrt(size),
      to: 7300 / Math.sqrt(size),
      at: 0.06,
      len: 0.75,
      loud: 0.0035,
      rise: 0.18,
    });
  };

  return { BIG_FAN, DESK_FAN, fanOff, fanOn, SMALL_FAN, screenOn };
}

export type Fans = ReturnType<typeof createFans>;
