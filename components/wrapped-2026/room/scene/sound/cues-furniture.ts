/* The cues for the room's furniture: the standing desks and the shelves,
   the bed and the chairs, the doors, the drawers and the wardrobe, the
   crate and the pizza box, and the light switch. */

import type { Cue, CuePlay } from "./types";
import type { Voice } from "./voice";

export function furnitureCues(v: Voice) {
  const { click, hiss, thump, tone } = v;

  /** Wood on wood along a runner: a rumble whose pitch moves, and a stop */
  const runner = (
    a: AudioContext,
    t: number,
    o: { len: number; from: number; to: number; loud: number; stop: number }
  ) => {
    hiss(a, t, {
      len: o.len,
      loud: o.loud,
      filter: "bandpass",
      freq: o.from,
      to: o.to,
      q: 3,
      rise: o.len * 0.2,
      hold: o.len * 0.5,
      flutter: [24, 14, 0.4],
    });
    thump(a, t, o.len - 0.04, o.stop, 0.06, 0.1);
    click(a, t, o.len - 0.04, 1200, 0.025, 0.014);
  };

  /** A standing desk's keypad beep, then its lift motor humming for the
      1.7 seconds the desk moves (desk-lift.ts), its pitch going `from` to
      `to`. The stop is its own cue. */
  const motor = (
    a: AudioContext,
    t: number,
    beep: number,
    from: number,
    to: number
  ) => {
    click(a, t, 0, 3200, 0.02, 0.006);
    tone(a, t, { freq: beep, len: 0.06, loud: 0.014, rise: 0.003 });
    const hum = { glide: 0.4, at: 0.08, len: 1.7, rise: 0.15, hold: 1.25 };
    tone(a, t, {
      ...hum,
      freq: from,
      to,
      wave: "sawtooth",
      loud: 0.022,
      lowpass: 520,
    });
    // The gearbox's whine, two octaves up
    tone(a, t, {
      ...hum,
      freq: from * 4,
      to: to * 4,
      wave: "triangle",
      loud: 0.006,
    });
  };

  return {
    /** The standing desk going up: the hum climbs a little as it starts */
    deskUp: (a, t) => motor(a, t, 2093, 92, 118),
    /** And coming down: a lower beep, and the hum easing off */
    deskDown: (a, t) => motor(a, t, 1568, 118, 96),
    /** The motor stopping: a soft bump through the frame */
    deskStop: (a, t) => {
      thump(a, t, 0, 120, 0.05, 0.12);
      click(a, t, 0, 700, 0.02, 0.02);
    },
    /** A knock on the solid desk top: deeper than a shelf */
    deskKnock: (a, t) => {
      thump(a, t, 0, 170, 0.08, 0.12);
      click(a, t, 0, 1000, 0.03, 0.012);
    },

    /** A knuckle on a hollow shelf board */
    shelfKnock: (a, t) => {
      for (const at of [0, 0.11]) {
        thump(a, t, at, 260, 0.05, 0.08);
        click(a, t, at, 1400, 0.03, 0.01);
      }
    },

    /** The bed: a soft bounce and the springs singing under it */
    bedSprings: (a, t) => {
      thump(a, t, 0, 90, 0.08, 0.2);
      [0.02, 0.2, 0.36].forEach((at, i) => {
        tone(a, t, {
          freq: 420 - i * 30,
          to: 360 - i * 30,
          at,
          len: 0.16,
          wave: "triangle",
          loud: 0.012 - i * 0.003,
          rise: 0.01,
          lowpass: 1200,
        });
      });
    },

    /** The gaming chair: the gas lift's sigh and the seat turning on its
        bearing */
    chairSpin: (a, t) => {
      hiss(a, t, {
        len: 0.35,
        loud: 0.03,
        filter: "highpass",
        freq: 2600,
        rise: 0.01,
      });
      hiss(a, t, {
        at: 0.2,
        len: 1.0,
        loud: 0.03,
        filter: "bandpass",
        freq: 300,
        to: 180,
        q: 2,
        rise: 0.2,
        hold: 0.4,
        flutter: [9, 3, 0.5],
      });
      thump(a, t, 1.15, 140, 0.03, 0.08);
    },

    /** The guest chair: a lighter swivel with a squeak in it */
    swivel: (a, t) => {
      tone(a, t, {
        freq: 620,
        to: 820,
        glide: 0.25,
        len: 0.3,
        wave: "sawtooth",
        loud: 0.008,
        rise: 0.05,
        lowpass: 1600,
      });
      hiss(a, t, {
        at: 0.1,
        len: 0.9,
        loud: 0.022,
        filter: "bandpass",
        freq: 420,
        to: 260,
        q: 2,
        rise: 0.2,
        hold: 0.3,
        flutter: [8, 3, 0.4],
      });
    },

    /** The room door closing: the swing of air, then the latch and frame */
    doorShut: (a, t) => {
      hiss(a, t, {
        len: 0.3,
        loud: 0.015,
        filter: "lowpass",
        freq: 500,
        rise: 0.15,
      });
      thump(a, t, 0.3, 85, 0.1, 0.2);
      click(a, t, 0.3, 1800, 0.04, 0.014);
      click(a, t, 0.34, 2600, 0.025, 0.008);
    },

    /** The cupboard: the magnet catch letting go and a short hinge note */
    cupboardOpen: (a, t) => {
      click(a, t, 0, 2200, 0.035, 0.008);
      tone(a, t, {
        freq: 480,
        to: 640,
        at: 0.05,
        len: 0.3,
        wave: "sawtooth",
        loud: 0.008,
        rise: 0.05,
        lowpass: 1400,
      });
    },
    /** Shut: a soft knock of the door and the magnet's click */
    cupboardShut: (a, t) => {
      thump(a, t, 0, 180, 0.06, 0.1);
      click(a, t, 0.02, 2600, 0.035, 0.008);
    },

    /** The chest of drawers: wooden drawers running out, one after another */
    drawerOut: (a, t) => {
      for (const at of [0, 0.12, 0.24]) {
        hiss(a, t, {
          at,
          len: 0.3,
          loud: 0.03,
          filter: "bandpass",
          freq: 380,
          to: 560,
          q: 3,
          rise: 0.06,
          flutter: [22, 12, 0.4],
        });
      }
      thump(a, t, 0.52, 160, 0.04, 0.08);
    },
    /** And running back in, ending with a firmer knock */
    drawerIn: (a, t) =>
      runner(a, t, { len: 0.45, from: 560, to: 360, loud: 0.035, stop: 130 }),

    /** The white ALEX units: lighter drawers on smoother runners */
    alexDrawers: (a, t) => {
      for (const at of [0, 0.09, 0.18]) {
        hiss(a, t, {
          at,
          len: 0.28,
          loud: 0.02,
          filter: "bandpass",
          freq: 1100,
          to: 1500,
          q: 2.5,
          rise: 0.05,
        });
      }
      click(a, t, 0.5, 1900, 0.025, 0.012);
      thump(a, t, 0.52, 210, 0.03, 0.06);
    },

    /** The wardrobe's sliding door rolling open on its track */
    wardrobeOpen: (a, t) =>
      runner(a, t, { len: 0.62, from: 220, to: 340, loud: 0.04, stop: 110 }),
    wardrobeShut: (a, t) =>
      runner(a, t, { len: 0.58, from: 340, to: 200, loud: 0.038, stop: 95 }),

    /** The crate's wooden lid lifting: a dry creak and the boards knocking */
    lidCreak: (a, t) => {
      click(a, t, 0, 1500, 0.03, 0.012);
      tone(a, t, {
        freq: 210,
        to: 300,
        glide: 0.4,
        at: 0.04,
        len: 0.45,
        wave: "sawtooth",
        loud: 0.012,
        rise: 0.05,
        hold: 0.25,
        lowpass: 900,
      });
      thump(a, t, 0.5, 140, 0.04, 0.1);
    },

    /** The pizza box: cardboard flap lifting off, a papery puff */
    boxOpen: (a, t) => {
      click(a, t, 0, 900, 0.03, 0.02);
      hiss(a, t, {
        len: 0.25,
        loud: 0.03,
        filter: "bandpass",
        freq: 900,
        to: 1800,
        q: 1,
        rise: 0.05,
      });
    },
    /** And flapping shut: a hollow cardboard pat */
    boxShut: (a, t) => {
      hiss(a, t, {
        len: 0.12,
        loud: 0.03,
        filter: "lowpass",
        freq: 700,
        rise: 0.05,
      });
      thump(a, t, 0.1, 200, 0.05, 0.08);
      click(a, t, 0.1, 800, 0.03, 0.02);
    },

    /** The light switch by the door: one firm plastic click going on */
    lightSwitch: (a, t) => {
      click(a, t, 0, 2800, 0.06, 0.008);
      click(a, t, 0.012, 1500, 0.04, 0.014);
      thump(a, t, 0.012, 240, 0.02, 0.04);
    },
    /** And going off: the same rocker, a little lower and duller */
    lightSwitchOff: (a, t) => {
      click(a, t, 0, 2200, 0.05, 0.01);
      click(a, t, 0.014, 1200, 0.035, 0.016);
      thump(a, t, 0.014, 200, 0.02, 0.04);
    },
  } satisfies Partial<Record<Cue, CuePlay>>;
}
