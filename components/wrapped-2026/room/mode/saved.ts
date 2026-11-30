import {
  loadItem,
  loadList,
  removeItem,
  saveItem,
  saveList,
  within,
} from "@/lib/storage";
import { FIGURE_IDS } from "../figure-ids";

/* What the room keeps between visits: the finds, the little figures and
   whether the sound effects are on */

const STORE_FOUND = "u26-room-found";
const STORE_FIGURES = "u26-room-figures";
const STORE_SOUND = "u26-room-sound";

/** The finds picked up before that are still in the room */
export const readFound = (valid: Set<string>) =>
  loadList(STORE_FOUND, within(valid));

export const saveFound = (found: string[]) => saveList(STORE_FOUND, found);

export const clearFound = () => removeItem(STORE_FOUND);

export const readFigures = () =>
  loadList(STORE_FIGURES, within(new Set<string>(FIGURE_IDS)));

export const saveFigures = (figures: string[]) =>
  saveList(STORE_FIGURES, figures);

/** Sound effects stay on unless they were turned off on an earlier visit */
export const readSound = () => loadItem(STORE_SOUND) !== "off";

export const saveSound = (on: boolean) =>
  saveItem(STORE_SOUND, on ? "on" : "off");
