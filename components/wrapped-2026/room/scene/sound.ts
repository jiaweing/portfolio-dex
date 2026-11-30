/* The room's sounds, made on the spot from a few oscillators and one short
   loop of noise. No files to download, and nothing plays until the visitor
   has pressed something. Each gadget in the room has a sound of its own, and
   the ones that switch on and off sound different each way: off is mostly
   on played backwards, and a little quieter. Everything stays soft, so it
   sits under the room music rather than over it. */

type Wave = OscillatorType;

/** What a press on a gadget sounds like */
export type Cue =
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

interface Tone {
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

interface Hiss {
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

export function createSound() {
  let ctx: AudioContext | null = null;
  let noiseLoop: AudioBuffer | null = null;
  let on = true;

  const audio = () => {
    if (!on) {
      return null;
    }
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) {
        return null;
      }
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => undefined);
    }
    return ctx;
  };

  /** One second of white noise, made once and looped by everything */
  const noise = (a: AudioContext) => {
    if (!noiseLoop) {
      noiseLoop = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const data = noiseLoop.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return noiseLoop;
  };

  /** Up to `loud` over `rise`, held for `hold`, and away by `start + len` */
  const envelope = (
    gain: AudioParam,
    start: number,
    len: number,
    loud: number,
    rise: number,
    hold: number
  ) => {
    gain.setValueAtTime(0.0001, start);
    gain.exponentialRampToValueAtTime(loud, start + rise);
    if (hold > 0) {
      gain.setValueAtTime(loud, start + rise + hold);
    }
    gain.exponentialRampToValueAtTime(0.0001, start + len);
  };

  const tone = (a: AudioContext, t0: number, o: Tone) => {
    const start = t0 + (o.at ?? 0);
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = o.wave ?? "sine";
    osc.frequency.setValueAtTime(o.freq, start);
    if (o.to) {
      osc.frequency.exponentialRampToValueAtTime(
        o.to,
        start + (o.glide ?? o.len)
      );
    }
    envelope(gain.gain, start, o.len, o.loud, o.rise ?? 0.01, o.hold ?? 0);
    if (o.lowpass) {
      const lp = a.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = o.lowpass;
      osc.connect(lp).connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(a.destination);
    osc.start(start);
    osc.stop(start + o.len + 0.02);
  };

  const hiss = (a: AudioContext, t0: number, o: Hiss) => {
    const start = t0 + (o.at ?? 0);
    const end = start + o.len + 0.02;
    const src = a.createBufferSource();
    src.buffer = noise(a);
    src.loop = true;
    const filter = a.createBiquadFilter();
    filter.type = o.filter;
    filter.Q.value = o.q ?? 1;
    filter.frequency.setValueAtTime(o.freq, start);
    if (o.to) {
      filter.frequency.exponentialRampToValueAtTime(o.to, start + o.len);
    }
    const gain = a.createGain();
    envelope(gain.gain, start, o.len, o.loud, o.rise ?? 0.004, o.hold ?? 0);
    src.connect(filter);
    if (o.flutter) {
      const [from, to, depth] = o.flutter;
      const beat = a.createGain();
      beat.gain.value = 1 - depth / 2;
      const lfo = a.createOscillator();
      const swing = a.createGain();
      swing.gain.value = depth / 2;
      lfo.frequency.setValueAtTime(from, start);
      lfo.frequency.linearRampToValueAtTime(to, start + o.len);
      lfo.connect(swing).connect(beat.gain);
      filter.connect(beat).connect(gain);
      lfo.start(start);
      lfo.stop(end);
    } else {
      filter.connect(gain);
    }
    gain.connect(a.destination);
    // A different stretch of the loop each time, so no two presses match
    src.start(start, Math.random() * 0.9);
    src.stop(end);
  };

  /** A small hard click: a switch, a button, a shutter blade */
  const click = (
    a: AudioContext,
    t0: number,
    at: number,
    freq: number,
    loud: number,
    len = 0.012
  ) => {
    hiss(a, t0, { at, len, loud, filter: "bandpass", freq, q: 3, rise: 0.001 });
  };

  /** A soft knock, felt more than heard */
  const thump = (
    a: AudioContext,
    t0: number,
    at: number,
    freq: number,
    loud: number,
    len = 0.14
  ) => {
    tone(a, t0, {
      freq,
      to: freq * 0.45,
      glide: len * 0.7,
      at,
      len,
      loud,
      rise: 0.004,
    });
  };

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

  /* ---------- The cues ---------- */

  const cues: Record<Cue, (a: AudioContext, t: number) => void> = {
    deskFanOn: (a, t) => fanOn(a, t, DESK_FAN),
    deskFanOff: (a, t) => fanOff(a, t, DESK_FAN),
    bigFanOn: (a, t) => fanOn(a, t, BIG_FAN),
    bigFanOff: (a, t) => fanOff(a, t, BIG_FAN),
    smallFanOn: (a, t) => fanOn(a, t, SMALL_FAN),
    smallFanOff: (a, t) => fanOff(a, t, SMALL_FAN),

    /** Two rising beeps from the unit, the louvre motor, then the air
        coming up */
    airconOn: (a, t) => {
      tone(a, t, { freq: 1760, len: 0.07, loud: 0.03, rise: 0.004 });
      tone(a, t, { freq: 2350, at: 0.1, len: 0.1, loud: 0.03, rise: 0.004 });
      tone(a, t, {
        freq: 140,
        to: 185,
        at: 0.28,
        len: 0.7,
        wave: "triangle",
        loud: 0.012,
        rise: 0.08,
        hold: 0.45,
        lowpass: 600,
      });
      hiss(a, t, {
        at: 0.35,
        len: 2.2,
        loud: 0.026,
        filter: "lowpass",
        freq: 300,
        to: 1500,
        q: 0.6,
        rise: 1.1,
        hold: 0.45,
      });
    },
    /** The same beeps falling, the louvre closing and the air dying away */
    airconOff: (a, t) => {
      tone(a, t, { freq: 2350, len: 0.06, loud: 0.026, rise: 0.004 });
      tone(a, t, { freq: 1568, at: 0.09, len: 0.12, loud: 0.026, rise: 0.004 });
      tone(a, t, {
        freq: 185,
        to: 135,
        at: 0.22,
        len: 0.6,
        wave: "triangle",
        loud: 0.01,
        rise: 0.06,
        hold: 0.35,
        lowpass: 600,
      });
      hiss(a, t, {
        len: 1.3,
        loud: 0.02,
        filter: "lowpass",
        freq: 1400,
        to: 240,
        q: 0.6,
        rise: 0.05,
        hold: 0.1,
      });
    },

    /** The lava lamp warming up: a slow bubble that rises and pops */
    lavaOn: (a, t) => {
      tone(a, t, {
        freq: 170,
        to: 430,
        glide: 0.24,
        len: 0.28,
        loud: 0.03,
        rise: 0.03,
      });
      tone(a, t, {
        freq: 640,
        to: 900,
        glide: 0.06,
        at: 0.24,
        len: 0.08,
        loud: 0.012,
        rise: 0.008,
      });
    },

    /** And going cold: the bubble sinks back down */
    lavaOff: (a, t) => {
      tone(a, t, {
        freq: 430,
        to: 140,
        glide: 0.26,
        len: 0.3,
        loud: 0.03,
        rise: 0.02,
      });
    },

    /** A coin in the little arcade machine: four square notes going up */
    arcade: (a, t) => {
      [523, 659, 784, 1047].forEach((freq, i) => {
        tone(a, t, {
          freq,
          at: i * 0.06,
          len: 0.075,
          wave: "square",
          loud: 0.016,
          rise: 0.003,
          lowpass: 2600,
        });
      });
    },

    /** The light stick: a little chain rattle, then the switch */
    lampOn: (a, t) => {
      tone(a, t, { freq: 5200, len: 0.025, loud: 0.008, rise: 0.002 });
      tone(a, t, {
        freq: 4700,
        at: 0.024,
        len: 0.025,
        loud: 0.008,
        rise: 0.002,
      });
      tone(a, t, {
        freq: 5600,
        at: 0.046,
        len: 0.025,
        loud: 0.007,
        rise: 0.002,
      });
      click(a, t, 0.085, 2400, 0.045, 0.02);
      thump(a, t, 0.085, 190, 0.03, 0.06);
    },
    /** Off: the switch first, lower, and the chain falling back after */
    lampOff: (a, t) => {
      click(a, t, 0, 1800, 0.035, 0.02);
      thump(a, t, 0, 160, 0.025, 0.06);
      tone(a, t, {
        freq: 4600,
        at: 0.07,
        len: 0.025,
        loud: 0.006,
        rise: 0.002,
      });
      tone(a, t, {
        freq: 4200,
        at: 0.094,
        len: 0.025,
        loud: 0.005,
        rise: 0.002,
      });
      tone(a, t, { freq: 3900, at: 0.12, len: 0.03, loud: 0.004, rise: 0.002 });
    },

    /** The smart display waking: one soft tone that leans up, and a glint
        above it */
    hubOn: (a, t) => {
      tone(a, t, {
        freq: 587,
        to: 880,
        glide: 0.1,
        len: 0.5,
        loud: 0.032,
        rise: 0.02,
      });
      tone(a, t, { freq: 1320, at: 0.08, len: 0.42, loud: 0.01, rise: 0.03 });
    },
    hubOff: (a, t) => {
      tone(a, t, {
        freq: 880,
        to: 523,
        glide: 0.16,
        len: 0.38,
        loud: 0.026,
        rise: 0.015,
      });
    },

    /** The console in its dock: the dock's click, then two notes a fifth
        apart, rising */
    switchOn: (a, t) => {
      click(a, t, 0, 3000, 0.018, 0.008);
      tone(a, t, {
        freq: 987.77,
        at: 0.02,
        len: 0.13,
        wave: "triangle",
        loud: 0.04,
        rise: 0.006,
      });
      tone(a, t, {
        freq: 1479.98,
        at: 0.1,
        len: 0.34,
        wave: "triangle",
        loud: 0.04,
        rise: 0.006,
      });
      tone(a, t, { freq: 2959.96, at: 0.1, len: 0.2, loud: 0.006 });
    },
    /** The same two notes the other way down, an octave lower and softer */
    switchOff: (a, t) => {
      tone(a, t, {
        freq: 739.99,
        len: 0.12,
        wave: "triangle",
        loud: 0.03,
        rise: 0.006,
      });
      tone(a, t, {
        freq: 493.88,
        at: 0.08,
        len: 0.26,
        wave: "triangle",
        loud: 0.028,
        rise: 0.006,
      });
      click(a, t, 0.3, 2400, 0.012, 0.008);
    },

    /** The small speaker: a low thump from its cone and a soft blip */
    speaker: (a, t) => {
      click(a, t, 0, 2000, 0.01, 0.012);
      thump(a, t, 0.01, 110, 0.065, 0.24);
      hiss(a, t, {
        at: 0.01,
        len: 0.07,
        loud: 0.025,
        filter: "lowpass",
        freq: 320,
      });
      tone(a, t, {
        freq: 1046.5,
        at: 0.16,
        len: 0.14,
        loud: 0.014,
        rise: 0.01,
      });
    },

    /** The camera: the first blade's sharp tick, then the heavier clack of
        the second */
    shutter: (a, t) => {
      click(a, t, 0, 4200, 0.09, 0.008);
      click(a, t, 0.055, 1700, 0.09, 0.022);
      thump(a, t, 0.055, 230, 0.02, 0.05);
    },

    /** The pocket camera's gimbal: a servo swinging out and back, then the
        record blip */
    gimbal: (a, t) => {
      const osc = a.createOscillator();
      const lp = a.createBiquadFilter();
      const gain = a.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(540, t + 0.2);
      osc.frequency.exponentialRampToValueAtTime(360, t + 0.46);
      lp.type = "lowpass";
      lp.frequency.value = 900;
      envelope(gain.gain, t, 0.5, 0.011, 0.04, 0.38);
      osc.connect(lp).connect(gain).connect(a.destination);
      osc.start(t);
      osc.stop(t + 0.52);
      tone(a, t, {
        freq: 1318.5,
        at: 0.52,
        len: 0.09,
        loud: 0.02,
        rise: 0.005,
      });
    },

    /** The tower: the power button, its fans rushing up, and a couple of
        drive ticks */
    pc: (a, t) => {
      click(a, t, 0, 2400, 0.04, 0.012);
      tone(a, t, {
        freq: 60,
        to: 120,
        glide: 0.4,
        at: 0.02,
        len: 0.95,
        wave: "sawtooth",
        loud: 0.012,
        rise: 0.2,
        hold: 0.3,
        lowpass: 320,
      });
      hiss(a, t, {
        at: 0.03,
        len: 1.0,
        loud: 0.036,
        filter: "bandpass",
        freq: 260,
        to: 720,
        q: 0.8,
        rise: 0.28,
        hold: 0.2,
        flutter: [6, 22, 0.3],
      });
      click(a, t, 0.36, 3800, 0.012, 0.006);
      click(a, t, 0.47, 3200, 0.01, 0.006);
      click(a, t, 0.52, 3500, 0.008, 0.006);
    },

    // The three screens on the main desk, the Dell, and the TV
    monitors: (a, t) => screenOn(a, t, 1),
    screen: (a, t) => screenOn(a, t, 0.8),
    tv: (a, t) => screenOn(a, t, 1.4),

    /** Two short buzzes, like a phone on a stand */
    phone: (a, t) => {
      for (const at of [0, 0.12]) {
        tone(a, t, {
          freq: 165,
          at,
          len: 0.075,
          wave: "square",
          loud: 0.028,
          rise: 0.005,
          lowpass: 420,
        });
      }
    },

    /** Two fingertip taps on the mic's foam */
    mic: (a, t) => {
      for (const at of [0, 0.16]) {
        thump(a, t, at, 140, 0.055, 0.12);
        hiss(a, t, {
          at,
          len: 0.05,
          loud: 0.016,
          filter: "lowpass",
          freq: 500,
        });
      }
    },

    /** The neon catching: a mains buzz that stutters in time with the
        flicker, a tick as it strikes, then a steady hum that fades */
    neon: (a, t) => {
      click(a, t, 0, 3000, 0.012, 0.006);
      const buzz = a.createOscillator();
      const band = a.createBiquadFilter();
      const gate = a.createGain();
      const gain = a.createGain();
      const lfo = a.createOscillator();
      const swing = a.createGain();
      buzz.type = "sawtooth";
      buzz.frequency.value = 100;
      band.type = "bandpass";
      band.frequency.value = 520;
      band.Q.value = 2;
      // The bubble flickers about six times a second: so does the buzz
      lfo.type = "square";
      lfo.frequency.value = 6;
      gate.gain.value = 0.5;
      swing.gain.value = 0.5;
      lfo.connect(swing).connect(gate.gain);
      envelope(gain.gain, t, 1.4, 0.034, 0.01, 0.85);
      buzz.connect(band).connect(gate).connect(gain).connect(a.destination);
      buzz.start(t);
      lfo.start(t);
      lfo.stop(t + 0.9);
      buzz.stop(t + 1.42);
    },

    /** Fabric sliding along, and the rings ticking on the rod */
    curtainsOpen: (a, t) => {
      hiss(a, t, {
        len: 0.6,
        loud: 0.045,
        filter: "bandpass",
        freq: 500,
        to: 1600,
        q: 0.7,
        rise: 0.2,
        hold: 0.1,
      });
      [3100, 3500, 3300].forEach((freq, i) => {
        tone(a, t, { freq, at: 0.03 + i * 0.09, len: 0.04, loud: 0.005 });
      });
    },
    curtainsShut: (a, t) => {
      hiss(a, t, {
        len: 0.6,
        loud: 0.04,
        filter: "bandpass",
        freq: 1600,
        to: 500,
        q: 0.7,
        rise: 0.2,
        hold: 0.1,
      });
      [3300, 3000, 2800].forEach((freq, i) => {
        tone(a, t, { freq, at: 0.03 + i * 0.09, len: 0.04, loud: 0.005 });
      });
    },
  };

  const note = (
    freq: number,
    at: number,
    len: number,
    wave: Wave = "triangle",
    loud = 0.07
  ) => {
    const a = audio();
    if (!a) {
      return;
    }
    tone(a, a.currentTime, { freq, at, len, wave, loud, rise: 0.012 });
  };

  return {
    setOn(value: boolean) {
      on = value;
    },
    /** A gadget was pressed */
    play(cue: Cue) {
      const a = audio();
      if (a) {
        cues[cue](a, a.currentTime);
      }
    },
    /** A toy was poked */
    poke() {
      note(520, 0, 0.09, "square", 0.03);
      note(700, 0.05, 0.1, "square", 0.025);
    },
    /** Something already found was picked up again */
    pick() {
      note(660, 0, 0.14);
      note(880, 0.07, 0.16);
    },
    /** A new find */
    unlock() {
      note(523.25, 0, 0.16);
      note(659.25, 0.09, 0.16);
      note(783.99, 0.18, 0.18);
      note(1046.5, 0.27, 0.34, "triangle", 0.08);
    },
    /** The last find */
    fanfare() {
      const run = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      run.forEach((f, i) => {
        note(f, i * 0.12, i === run.length - 1 ? 0.7 : 0.2, "triangle", 0.08);
      });
      note(261.63, 0.72, 0.8, "sawtooth", 0.025);
    },
    /** Something is about to happen: two low, uneasy notes */
    omen() {
      note(110, 0, 0.9, "sine", 0.09);
      note(116.5, 0.5, 1.1, "sine", 0.08);
      note(880, 1.3, 0.08, "square", 0.012);
      note(660, 1.9, 0.08, "square", 0.012);
    },
    /** A live event begins: a slow chord that opens upward */
    swell() {
      const chord = [196, 293.66, 392, 493.88, 587.33];
      chord.forEach((f, i) => {
        note(f, i * 0.28, 2.6 - i * 0.2, "sine", 0.05);
      });
      note(1174.66, 1.5, 1.4, "triangle", 0.03);
    },
    dispose() {
      ctx?.close().catch(() => undefined);
      ctx = null;
      noiseLoop = null;
    },
  };
}

export type Sound = ReturnType<typeof createSound>;
