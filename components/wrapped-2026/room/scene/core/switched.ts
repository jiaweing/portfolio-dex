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
import type { Power } from "../power";

/** The sky light and the sun, in colour and strength */
interface Look {
  sky: Color;
  ground: Color;
  hemi: number;
  sun: Color;
  sunPower: number;
}

/** How much of the outside shut curtains still let in, through the gap */
const SLIVER = 0.22;
/** How fast the lamps go out or come on, and the curtains' own pace */
const FLICK = 9;
const DRAW = 3.4;

/* The light switch, laid over the light the theme sets (light.ts). On,
   nothing changes. Off, the ceiling strip and the desk lamp go out and what
   is left comes in from outside, by the visitor's own clock: daylight
   through the window by day, blue at dusk, next to nothing at night. Shut
   curtains cut that down to a sliver. Only strengths and colours move: no
   new lights, nothing new casting shadows. How far off the lights are and
   how much comes in from outside go back on `power`, for the things in the
   room that shine by themselves (lights-out.ts). */
export function switchedLight(
  lights: {
    hemi: HemisphereLight;
    sun: DirectionalLight;
    strip: PointLight;
    desk: PointLight;
  },
  power: Power,
  /** The theme's daylight: the outside is worked out as shares of it, so a
      retune of the day carries through */
  day: Look
) {
  const { hemi, sun, strip, desk } = lights;
  const outside: Record<SkyPhase, Look> = {
    day: {
      ...day,
      hemi: day.hemi * 0.8,
      sunPower: day.sunPower * 0.85,
    },
    dawn: {
      sky: oklch(0.82, 0.07, 45),
      ground: oklch(0.55, 0.06, 320),
      hemi: day.hemi * 0.42,
      sun: oklch(0.9, 0.08, 60),
      sunPower: day.sunPower * 0.35,
    },
    dusk: {
      sky: oklch(0.56, 0.12, 262),
      ground: oklch(0.34, 0.08, 285),
      hemi: day.hemi * 0.32,
      sun: oklch(0.62, 0.11, 258),
      sunPower: day.sunPower * 0.16,
    },
    night: {
      sky: oklch(0.36, 0.07, 266),
      ground: oklch(0.2, 0.04, 285),
      hemi: day.hemi * 0.07,
      sun: oklch(0.5, 0.06, 262),
      sunPower: day.sunPower * 0.03,
    },
  };
  const full = day.hemi + day.sunPower;
  let lit = power.on ? 1 : 0;
  let open = power.open ? 1 : SLIVER;
  let at = -1;

  return (time: number, sky: SkyPhase) => {
    // With motion turned off the room passes no time, and this just jumps
    const dt = at < 0 ? 0 : Math.max(0, time - at);
    at = time;
    lit = approach(lit, power.on ? 1 : 0, dt, FLICK);
    open = approach(open, power.open ? 1 : SLIVER, dt, DRAW);
    const out = outside[sky];
    power.lit = lit;
    power.outside = ((out.hemi + out.sunPower) * open) / full;
    strip.intensity *= lit;
    desk.intensity *= lit;
    const off = 1 - lit;
    if (off < 0.001) {
      return;
    }
    hemi.color.lerp(out.sky, off);
    hemi.groundColor.lerp(out.ground, off);
    hemi.intensity = lerp(hemi.intensity, out.hemi * open, off);
    sun.color.lerp(out.sun, off);
    sun.intensity = lerp(sun.intensity, out.sunPower * open, off);
  };
}
