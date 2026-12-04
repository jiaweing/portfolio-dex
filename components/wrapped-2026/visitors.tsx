import { getSiteStats } from "@/lib/plausible";
import { VisitorsBoard } from "./visitors-board";

/* The people who came to the site, from Plausible: one big number and a
   scoreboard of the rest. Sits in the Now live chapter. The server reads the
   numbers it can (saved, or live when it holds the keys) so the block is
   never empty; the board then brings them up to date in the browser. */

export async function Visitors() {
  return <VisitorsBoard initial={await getSiteStats()} />;
}
