import type { Core } from "../scene/core/context";

/* Stands in for the site's console handles for checking the room. A room on
   someone else's page puts nothing on their window. */

export function createChecking(_c: Core): Pick<Core, "claimHandles"> {
  return { claimHandles: () => undefined };
}
