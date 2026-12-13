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

/** For a page back from the back-forward cache: read the saved setting
    again, as another page may have changed it meanwhile. A choice storage
    refused is kept. */
export function rereadSounds() {
  try {
    localStorage.getItem(SOUNDS_KEY);
  } catch {
    return;
  }
  chosen = null;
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
