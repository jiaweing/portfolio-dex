import { clamp } from "@/lib/math";
import type { Actor } from "./builders/base";

/* Things that hold where their reaction ends: the crate with its lid up,
   the drawers pulled out, the chair with its crown on. They stay that way
   while they are the thing in hand, and run the same reaction backwards
   when they are let go, so whatever opens shuts again. Everything else ends
   its reaction back where it began, and just plays it again. */

/** Going back takes this much of the time the way out took */
const BACK = 0.6;

/** Sets a thing off. One that holds picks up from where it is, so a lid on
    its way down goes back up from there, and one that is open stays open. */
export function setOff(actor: Actor, time: number) {
  actor.way = 1;
  actor.clickedAt = time - (actor.holds ? actor.at * actor.dur : 0);
}

/** Runs a thing that holds back to where it began. True if it had anywhere
    to go back from. */
export function letGo(actor: Actor, time: number) {
  if (!(actor.holds && actor.at > 0)) {
    return false;
  }
  actor.way = -1;
  actor.clickedAt = time - (1 - actor.at) * actor.dur * BACK;
  return true;
}

/** Far enough along that a press means "shut it", not a second click of
    the press that opened it */
export const isOut = (actor: Actor) =>
  actor.holds && actor.way > 0 && actor.at > 0.35;

/** Moves a thing along its reaction, either way. With motion turned off it
    is at the end at once. */
export function moveAlong(actor: Actor, time: number, still: boolean) {
  if (actor.clickedAt < 0 || !actor.react) {
    return;
  }
  const out = actor.way > 0;
  const span = out ? actor.dur : actor.dur * BACK;
  const t = still ? span : time - actor.clickedAt;
  const q = clamp(t / span, 0, 1);
  const p = out ? q : 1 - q;
  actor.react(p, out ? t : p * actor.dur);
  actor.at = actor.holds ? p : 0;
  if (q >= 1) {
    actor.clickedAt = -1;
  }
}
