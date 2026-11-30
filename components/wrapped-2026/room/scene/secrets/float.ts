import { easeOutCubic, hash } from "@/lib/math";
import type { Actor, Kit } from "../builders/base";
import { part } from "../builders/util";
import { arc } from "../motion";
import { loose } from "./hub";

/* Zero gravity. Drag the room hard from side to side, like shaking a snow
   globe, and gravity lets go: everything loose drifts up off whatever it
   stood on, each thing to its own height, and hangs there bobbing. Then it
   all comes down at once. */

const UP = 1.7;
const HANG = 6.2;
const FALL = 0.42;
const LENGTH = HANG + FALL + 0.5;

export function buildFloat(k: Kit) {
  const hub = k.secrets;
  let at = -1;
  let landed = false;
  let movers: Actor[] = [];

  hub.shakes.push(() => {
    if (hub.show) {
      return;
    }
    if (hub.still) {
      hub.found("float");
      return;
    }
    hub.show = "float";
    at = hub.time;
    landed = false;
    movers = loose(k);
    hub.tell.cue("floatUp");
  });

  k.idles.push((time) => {
    if (at < 0) {
      return;
    }
    const t = time - at;
    if (t >= LENGTH) {
      for (const actor of movers) {
        actor.bump = 0;
      }
      hub.mood.glow = 0;
      hub.show = null;
      at = -1;
      // If the clock was jumped past the landing, it is told here
      hub.found("float");
      return;
    }
    movers.forEach((actor, i) => {
      const wait = 0.5 * hash(i * 1.9);
      const high = 0.16 + 0.42 * hash(i * 7.3);
      const up = easeOutCubic(part(t, wait, wait + UP));
      const bob = 0.022 * Math.sin(t * 1.6 + i * 1.3) * up;
      // Down like a dropped thing, not eased: slow at first, then fast
      const down = part(t, HANG, HANG + FALL) ** 2;
      const bounce = 0.03 * arc(part(t, HANG + FALL, HANG + FALL + 0.3));
      actor.bump = (high * up + bob) * (1 - down) + bounce;
    });
    hub.mood.glow = 0.9 * part(t, 0, 1) * (1 - part(t, HANG, HANG + FALL));
    if (!landed && t > HANG + FALL) {
      landed = true;
      hub.tell.cue("landing");
      // Told as it lands, so the note does not cover the floating
      hub.found("float");
    }
  });
}
