import { cue, sinceCue } from "./cue";

/* Menus, popovers, dialogs and folding sections: heard when they open and
   close, whatever closed them (the button, Escape, a click outside). Every
   one of them flips aria-expanded on its button, so that is what this
   watches, rather than marking each button by hand. */

const OFF = '[data-site-sounds="off"]';
/** A panel only sounds this soon after a press or a key: one that opens on
    hover or on a timer stays silent */
const AFTER_PRESS_MS = 1000;
/** Two panels trading places in one move are one cue */
const GAP_MS = 120;

let pressedAt = Number.NEGATIVE_INFINITY;

/** Call on every press and key, so panels can tell a person moved them */
export function notePress() {
  pressedAt = performance.now();
}

function moved(record: MutationRecord): "open" | "close" | null {
  const el = record.target as Element;
  const now = el.getAttribute("aria-expanded");
  // Only a real flip: not a button that has just appeared or lost the state
  if (now === null || record.oldValue === null || now === record.oldValue) {
    return null;
  }
  if (el.closest(OFF)) {
    return null;
  }
  return now === "true" ? "open" : "close";
}

/** Starts watching the page. Returns the function that stops it. */
export function watchPanels() {
  if (typeof MutationObserver === "undefined") {
    return () => undefined;
  }
  const observer = new MutationObserver((records) => {
    if (performance.now() - pressedAt > AFTER_PRESS_MS) {
      return;
    }
    if (Math.min(sinceCue("open"), sinceCue("close")) < GAP_MS) {
      return;
    }
    let move: "open" | "close" | null = null;
    let dialog = false;
    for (const record of records) {
      const next = moved(record);
      if (!next || move === "open") {
        continue;
      }
      move = next;
      dialog =
        (record.target as Element).getAttribute("aria-haspopup") === "dialog";
    }
    if (move) {
      cue(move, { emphasis: dialog ? "normal" : "subtle" });
    }
  });
  observer.observe(document.documentElement, {
    attributeFilter: ["aria-expanded"],
    attributeOldValue: true,
    attributes: true,
    subtree: true,
  });
  return () => observer.disconnect();
}
