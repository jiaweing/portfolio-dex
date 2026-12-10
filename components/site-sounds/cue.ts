import {
  type PlayOptions,
  play,
  type SoundName,
  setEnabled,
  unlock,
} from "cuelume";
import { saveSounds } from "@/lib/site-sounds";

/* One place every sound goes through, so a part of the page can tell what
   was just heard and stay quiet instead of piling a second cue on top. */

const heard = new Map<string, number>();
let latest = Number.NEGATIVE_INFINITY;

/** Sent on window for every cue, with its name: for anything that wants to
    follow the sounds, such as a caption or a test */
export const CUE_EVENT = "site-sound";

/** Records a cue that cuelume plays by itself, from a marked element */
export function noteCue(name: string) {
  latest = performance.now();
  heard.set(name, latest);
  window.dispatchEvent(new CustomEvent(CUE_EVENT, { detail: name }));
}

/** Milliseconds since `name` was last heard, or since any cue at all */
export function sinceCue(name?: string) {
  const at = name ? (heard.get(name) ?? Number.NEGATIVE_INFINITY) : latest;
  return performance.now() - at;
}

let hushedUntil = Number.NEGATIVE_INFINITY;

/** Page changes make no sound: a move to another page started from code
    (search) calls this, so the panel closing on the way stays quiet too */
export function hush(ms = 800) {
  hushedUntil = performance.now() + ms;
}

/** Plays a cue from code: an outcome, a panel opening */
export function cue(name: SoundName, options?: PlayOptions) {
  if (performance.now() < hushedUntil) {
    return;
  }
  noteCue(name);
  play(name, options);
}

/** Something reached the clipboard */
export const copied = () => cue("success", { emphasis: "subtle" });

/** Turns the sounds off or on and remembers it. Coming back on is heard:
    that one snap is how a visitor knows their speakers are in. */
export async function switchSounds(on: boolean) {
  saveSounds(on);
  if (!on) {
    return;
  }
  setEnabled(true);
  // Some browsers only start audio inside the click that asks for it
  if (await unlock()) {
    cue("toggle");
  }
}
