import type { Material, Mesh } from "three";
import { partOf } from "../lights-out";
import { fixture, toggle } from "../power";
import type { Cue } from "../sound/types";
import type { Kit } from "./base";

/* The press on one of the room's own lights (power.ts): it turns that light
   off, or back on, by itself. The last one off is lights out. */

/** A neon sign: off at a press, and on again with the flicker of a tube
    catching. Its glass goes dark with it (lights-out.ts). */
export function neonPress(
  k: Kit,
  id: string,
  sign: Mesh,
  /** The sound of it catching */
  cue: Cue,
  share: number
) {
  const own = fixture(k.power, id, share);
  partOf(sign.material as Material, id);
  return {
    tap: () => toggle(k.power, id),
    cue: (): Cue => (own.on ? cue : "lampOff"),
    react: (p: number, t: number) => {
      // Going off it simply goes; coming on it stutters first
      sign.visible = !own.on || p >= 1 || Math.sin(t * 38) > -0.2;
    },
  };
}

/** A plain light: off at a press, on at the next, with a click each way */
export function lightPress(k: Kit, id: string, share: number) {
  const own = fixture(k.power, id, share);
  return {
    own,
    tap: () => toggle(k.power, id),
    cue: (): Cue => (own.on ? "lampOn" : "lampOff"),
  };
}
