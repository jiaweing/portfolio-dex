import type {
  Color,
  DirectionalLight,
  HemisphereLight,
  PointLight,
} from "three";
import { lerp } from "@/lib/math";
import type { SkyPhase } from "../../season";
import { oklch } from "../kit";
import { approach } from "../motion";
import { litOf, type Power } from "../power";
import type { WindowLight } from "./window-light";

/** The sky light and the sun, in colour and strength */
interface Look {
  sky: Color;
  ground: Color;
  hemi: number;
  sun: Color;
  sunPower: number;
}

/** The room with its lights off, at one time of day */
interface Dark {
  /** What still fills the room, bounced in from the window, as shares of
      the theme's daylight */
  sky: Color;
  ground: Color;
  hemi: number;
  /** The open side's light, which the lights off nearly put out */
  sunPower: number;
  /** The light through the window: its colour, the patch it throws, the
      bounce off the sill and the shaft through the air */
  window: Color;
  patch: number;
  bounce: number;
  beam: Color;
  beamPower: number;
  /** How bright the room looks, 0 to 1 of a full day, for the things that
      shine by themselves (lights-out.ts) */
  seen: number;
}

/** How much of the outside shut curtains still let in, through the gap */
const SLIVER = 0.22;
/** How fast the lamps go out or come on, and the curtains' own pace */
const FLICK = 9;
const DRAW = 3.4;

/* The room's lights, laid over the light the theme sets (light.ts). All
   on, nothing changes. Each light that goes off takes its share of the
   room's light with it, the ceiling strip most of all, and what comes in
   through the window takes over, by the visitor's own clock: a bright patch
   of daylight on the desk and the floor by day, with the far corners gone
   dim; a cool, faint patch of moonlight at night, with the rest of the room
   near dark. Shut curtains cut that down to a sliver. How far on each light
   is, how much the room is lit, how far out of lights out it is and how
   much comes in from outside go back on `power`, for the things in the room
   that shine by themselves (lights-out.ts). */
export function switchedLight(
  lights: {
    hemi: HemisphereLight;
    sun: DirectionalLight;
    strip: PointLight;
    desk: PointLight;
    window: WindowLight;
  },
  power: Power,
  /** The theme's daylight: the outside is worked out as shares of it, so a
      retune of the day carries through */
  day: Look
) {
  const { hemi, sun, strip, desk, window } = lights;
  const sun0 = day.sunPower;
  const dark: Record<SkyPhase, Dark> = {
    day: {
      sky: oklch(0.9, 0.03, 240),
      ground: oklch(0.62, 0.04, 70),
      hemi: day.hemi * 0.17,
      sunPower: 0,
      window: oklch(0.99, 0.035, 88),
      patch: 3.4,
      bounce: 0.7,
      beam: oklch(0.98, 0.04, 88),
      beamPower: 0.5,
      seen: 0.6,
    },
    dawn: {
      sky: oklch(0.78, 0.06, 40),
      ground: oklch(0.48, 0.05, 320),
      hemi: day.hemi * 0.18,
      sunPower: sun0 * 0.04,
      window: oklch(0.88, 0.11, 58),
      patch: 2,
      bounce: 0.7,
      beam: oklch(0.85, 0.12, 58),
      beamPower: 0.4,
      seen: 0.42,
    },
    dusk: {
      sky: oklch(0.55, 0.11, 262),
      ground: oklch(0.32, 0.07, 285),
      hemi: day.hemi * 0.1,
      sunPower: sun0 * 0.02,
      window: oklch(0.72, 0.1, 262),
      patch: 1.2,
      bounce: 0.35,
      beam: oklch(0.7, 0.1, 262),
      beamPower: 0.45,
      seen: 0.26,
    },
    night: {
      sky: oklch(0.38, 0.07, 262),
      ground: oklch(0.2, 0.04, 285),
      hemi: day.hemi * 0.045,
      sunPower: 0,
      window: oklch(0.8, 0.07, 250),
      patch: 1.05,
      bounce: 0.14,
      beam: oklch(0.72, 0.09, 250),
      beamPower: 0.55,
      seen: 0.12,
    },
  };
  let awake = power.on ? 1 : 0;
  let open = power.open ? 1 : SLIVER;
  let at = -1;

  return (time: number, sky: SkyPhase) => {
    // With motion turned off the room passes no time, and this just jumps
    const dt = at < 0 ? 0 : Math.max(0, time - at);
    at = time;
    let lit = 0;
    let shares = 0;
    for (const f of power.fixtures.values()) {
      f.lit = approach(f.lit, f.on ? 1 : 0, dt, FLICK);
      lit += f.share * f.lit;
      shares += f.share;
    }
    awake = approach(awake, power.on ? 1 : 0, dt, FLICK);
    // No lights of its own yet: the room follows lights out alone
    lit = shares > 0 ? lit / shares : awake;
    open = approach(open, power.open ? 1 : SLIVER, dt, DRAW);
    const out = dark[sky];
    power.lit = lit;
    power.awake = awake;
    power.outside = out.seen * open;
    // The lamp over the room is the ceiling strip's; the one over the desk
    // is the light bars', which go only with lights out
    strip.intensity *= litOf(power, "ceiling");
    desk.intensity *= awake;
    const off = 1 - lit;
    // Shut, the curtains themselves throw the shadow; this takes the rest
    const inside = lerp(0.45, 1, (open - SLIVER) / (1 - SLIVER));
    window.set({
      color: out.window,
      power: out.patch * off * inside,
      bounce: out.bounce * off * open,
      beam: out.beam,
      beamPower: out.beamPower * off * open,
    });
    if (off < 0.001) {
      return;
    }
    hemi.color.lerp(out.sky, off);
    hemi.groundColor.lerp(out.ground, off);
    hemi.intensity = lerp(hemi.intensity, out.hemi * open, off);
    sun.color.lerp(out.sky, off);
    sun.intensity = lerp(sun.intensity, out.sunPower * open, off);
  };
}
