import type { Core } from "../scene/core/context";

/* Stands in for the loader of the site's live events. This room has none:
   asking for one fails quietly, and there are no souvenirs to show. */

export function createLiveLoader(
  _c: Core
): Pick<Core, "loadLive" | "showSouvenirs"> {
  return {
    loadLive: () => Promise.reject(new Error("This room has no live events")),
    showSouvenirs: () => undefined,
  };
}
