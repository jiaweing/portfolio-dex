import type { GuestbookEntry } from "@/lib/guestbook";
import { loadJson, saveJson } from "@/lib/storage";

/* Shared by the guestbook page and the guestbook in the room: the edit
   tokens for the signatures this browser put up, and the pad's inks. */

const OWNED_KEY = "guestbook:owned";

export type Owned = Record<string, string>;

// Ownership lasts for this visit only when storage is blocked
export const readOwned = () => loadJson<Owned>(OWNED_KEY, {});
export const writeOwned = (owned: Owned) => saveJson(OWNED_KEY, owned);

// Pad ink colours, lifted so they read on both themes. Black follows the text colour.
export const INK_FILL: Record<
  GuestbookEntry["paths"][number]["color"],
  string
> = {
  black: "currentColor",
  blue: "#4f7cff",
  violet: "#8b5cf6",
};
