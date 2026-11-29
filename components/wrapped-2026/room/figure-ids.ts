/* The five little figures hidden round the room, by where they hide. Shared
   by the scene and the room's interface, so the interface can count them
   without loading three.js. */

export const FIGURE_IDS = [
  "monitor",
  "tower",
  "rod",
  "corner",
  "chair",
] as const;
export type FigureId = (typeof FIGURE_IDS)[number];
export const FIGURE_COUNT = FIGURE_IDS.length;
