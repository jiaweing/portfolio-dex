import {
  loadItem,
  loadList,
  removeItem,
  saveItem,
  saveList,
  within,
} from "@/lib/storage";
import { FIGURE_IDS } from "../figure-ids";
import { SECRET_IDS, type SecretId } from "../secrets";

/* What the room keeps between visits: the finds, the little figures, the
   secrets, whether the ask for a live event is open, and whether the sound
   effects are on */

const STORE_FOUND = "u26-room-found";
const STORE_FIGURES = "u26-room-figures";
const STORE_SOUND = "u26-room-sound";
const STORE_SECRETS = "u26-room-secrets";
const STORE_LIVE_OPEN = "u26-room-live-open";

/** The finds picked up before that are still in the room */
export const readFound = (valid: Set<string>) =>
  loadList(STORE_FOUND, within(valid));

export const saveFound = (found: string[]) => saveList(STORE_FOUND, found);

export const clearFound = () => removeItem(STORE_FOUND);

/** Everything the room keeps of what was found, gone: the finds, the
    little figures, the secrets and the open ask. The sound stays. */
export function clearProgress() {
  removeItem(STORE_FOUND);
  removeItem(STORE_FIGURES);
  removeItem(STORE_SECRETS);
  removeItem(STORE_LIVE_OPEN);
}

export const readFigures = () =>
  loadList(STORE_FIGURES, within(new Set<string>(FIGURE_IDS)));

export const saveFigures = (figures: string[]) =>
  saveList(STORE_FIGURES, figures);

export const readSecrets = () =>
  loadList(STORE_SECRETS, within(new Set<string>(SECRET_IDS))) as SecretId[];

export const saveSecrets = (secrets: SecretId[]) =>
  saveList(STORE_SECRETS, secrets);

/** The ask for a live event, once earned, stays open: starting the finds
    over, or a later hiding place, does not lock it again */
export const readLiveOpen = () => loadItem(STORE_LIVE_OPEN) === "yes";

export const saveLiveOpen = () => saveItem(STORE_LIVE_OPEN, "yes");

/** Sound effects stay on unless they were turned off on an earlier visit */
export const readSound = () => loadItem(STORE_SOUND) !== "off";

export const saveSound = (on: boolean) =>
  saveItem(STORE_SOUND, on ? "on" : "off");
