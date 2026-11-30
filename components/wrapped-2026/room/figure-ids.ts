/* The ten little figures hidden round the room, by where they hide. Shared
   by the scene and the room's interface, so the interface can count them
   without loading three.js. The first five are the original hunt: their
   names stay as they are, so what a visitor found before still counts.
   The last one sits outside, on the ledge under the window. */

export const FIGURE_IDS = [
  "monitor",
  "tower",
  "rod",
  "corner",
  "chair",
  "bed",
  "door",
  "tv",
  "shelf",
  "ledge",
] as const;
export type FigureId = (typeof FIGURE_IDS)[number];
export const FIGURE_COUNT = FIGURE_IDS.length;
