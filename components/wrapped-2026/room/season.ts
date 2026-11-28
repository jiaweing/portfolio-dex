/* When the room is dressed up for Christmas: all of December. Adding
   ?xmas=1 to the address turns it on any day of the year, and ?xmas=0 turns
   it off, so both looks can be checked whatever the date. */

export function isFestive(
  now: Date = new Date(),
  search: string = window.location.search
) {
  const forced = new URLSearchParams(search).get("xmas");
  if (forced !== null) {
    return !["0", "off", "false"].includes(forced);
  }
  return now.getMonth() === 11;
}

/* What the window shows, from the visitor's own clock: dawn 6 to 8, day 8
   to 18, dusk 18 to 20, night 20 to 6. No location and no permission: only
   the local time the browser already knows. ?sky=day, ?sky=dawn, ?sky=dusk
   or ?sky=night picks one, so each can be checked at any hour. */
export type SkyPhase = "dawn" | "day" | "dusk" | "night";
const PHASES: SkyPhase[] = ["dawn", "day", "dusk", "night"];

export function skyPhase(
  now: Date = new Date(),
  search: string = window.location.search
): SkyPhase {
  const forced = new URLSearchParams(search).get("sky");
  if (forced && (PHASES as string[]).includes(forced)) {
    return forced as SkyPhase;
  }
  const h = now.getHours();
  if (h >= 6 && h < 8) {
    return "dawn";
  }
  if (h >= 8 && h < 18) {
    return "day";
  }
  if (h >= 18 && h < 20) {
    return "dusk";
  }
  return "night";
}
