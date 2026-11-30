import { easeOutCubic, hash } from "@/lib/math";
import { DANCE } from "../../secrets";
import type { Actor, Kit } from "../builders/base";
import { part } from "../builders/util";
import { arc } from "../motion";
import { loose, streak } from "./hub";

/* Bass drop. Three taps on the little speaker by the bed and it finds its
   volume: the lights go down, the strips change colour on every beat, and
   everything loose in the room hops in time, half of it on one beat and
   half on the next. Sixteen beats, then the room is as it was. */

const { beat: BEAT, beats: BEATS } = DANCE;
/** How much of the room's own light goes, and the seconds it takes to come
    back at the end */
const DIM = 0.55;
const UP = 0.6;

export function buildDance(k: Kit) {
  const hub = k.secrets;
  let at = -1;
  let movers: Actor[] = [];

  streak(hub, ["speaker"], 3, 2.6, () => {
    if (hub.show) {
      return;
    }
    if (hub.still) {
      hub.found("bass");
      return;
    }
    hub.show = "bass";
    at = hub.wall();
    movers = loose(k);
    hub.tell.cue("dance");
  });

  k.idles.push(() => {
    if (at < 0) {
      return;
    }
    // By the clock on the wall, so it keeps time with the music
    const t = hub.wall() - at;
    const beat = Math.floor(t / BEAT);
    const into = t / BEAT - beat;
    if (beat >= BEATS) {
      // The last hit of the music: everything lands and the lights come up
      const up = part(t, BEATS * BEAT, BEATS * BEAT + UP);
      for (const actor of movers) {
        actor.bump = 0;
      }
      hub.mood.night = null;
      hub.mood.light = 1 - DIM * (1 - up);
      hub.mood.glow = 2.6 * (1 - up) ** 2;
      if (up >= 1) {
        hub.show = null;
        at = -1;
        // Told once it is over, so the note does not cover the dancing
        hub.found("bass");
      }
      return;
    }
    hub.mood.night = 1;
    // Most of the room's own light goes, so the strips do the lighting
    hub.mood.light = 1 - DIM * part(t, 0, 0.5);
    hub.mood.glow = 2.6 * (1 - into) ** 2;
    // A new colour on every beat, snapped to rather than drifted to
    hub.mood.rush = (beat + easeOutCubic(part(into, 0, 0.25))) * 0.21;
    const hop = arc(part(into, 0, 0.72));
    // Every fourth beat they all go up together, and higher
    const all = beat % 4 === 3;
    movers.forEach((actor, i) => {
      const mine = all || (beat + i) % 2 === 0;
      const high = 0.035 + 0.03 * hash(i * 3.7);
      actor.bump = mine ? hop * high * (all ? 1.7 : 1) : 0;
    });
  });
}
