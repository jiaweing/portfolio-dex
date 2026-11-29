/* The miniature of the room on the page and the room that opens over the
   whole page are two views of one place. They pass the visitor between them
   through here, so the miniature can fly up to fill the screen, hand over to
   the room, and take it back again on the way out. Nothing in this file
   loads three.js. */

/** Half the room's widest reach across and up the screen, in the scene's
    units, whichever way it is turned (worked out by the scene's `measure`) */
export const EXT = { w: 3.034, h: 2.908 };

/** How far the room's own home view lifts it off the middle of the screen */
export const homeLift = (vw: number) => (vw < 900 ? 150 : 96) / 2 - 34;

/** Scene units per CSS pixel when the room sits in its home view */
export function homePerPx(vw: number, vh: number) {
  const clear = Math.max(0.3, 1 - 150 / vh);
  const fit = Math.max((EXT.h * 2) / clear, (EXT.w * 2 * 1.06) / (vw / vh));
  return fit / vh;
}

/** Scene units per CSS pixel when the room is fitted into a w by h box */
export const miniPerPx = (w: number, h: number) =>
  Math.max((EXT.h * 2) / h, (EXT.w * 2 * 1.06) / w) * 1.04;

/**
 * - `landed`: the miniature fills the screen in the home view; open the room
 * - `shown`: the room is on screen and covers the miniature
 * - `leave`: the room is about to fade; the miniature must be ready under it
 * - `gone`: the room has closed; the miniature flies back to the page
 */
export type BridgeEvent = "landed" | "shown" | "leave" | "gone";

/** How the visitor is arriving: flown in from the miniature, or a plain
    fade for people who turn motion off */
export type Arrival = "mini" | "fade";

const bus = typeof window === "undefined" ? undefined : new EventTarget();

export const bridge = {
  /** Set by the miniature just before it sends the page to #room */
  arriving: null as Arrival | null,
  /** The flight is over and the room may open */
  landed: false,
  emit(event: BridgeEvent) {
    bus?.dispatchEvent(new Event(event));
  },
  on(event: BridgeEvent, fn: () => void) {
    bus?.addEventListener(event, fn);
    return () => bus?.removeEventListener(event, fn);
  },
};
