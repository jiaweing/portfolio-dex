/* Whether the site's interface sounds are on: remembered in localStorage,
   on until a visitor turns them off. The sounds themselves live in
   components/site-sounds; this file has no audio in it, so anything may
   read the setting. */

export const SOUNDS_KEY = "site-sounds";
/** Sent when the setting changes, so other parts of the page can follow */
export const SOUNDS_EVENT = "site-sounds-change";

// The choice made on this page, for when storage refuses to keep it
let chosen: boolean | null = null;

export function readSounds(): boolean {
  if (chosen !== null) {
    return chosen;
  }
  try {
    return localStorage.getItem(SOUNDS_KEY) !== "off";
  } catch {
    return true;
  }
}

export function saveSounds(on: boolean) {
  chosen = on;
  try {
    localStorage.setItem(SOUNDS_KEY, on ? "on" : "off");
  } catch {
    // Storage refused: the choice lasts for this page only
  }
  window.dispatchEvent(new CustomEvent(SOUNDS_EVENT, { detail: on }));
}
