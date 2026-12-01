import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useEffect,
} from "react";
import type { LiveName, LiveWhen } from "../live";
import {
  NEW_YEAR_COUNT,
  NEW_YEAR_HEADS_UP_MS,
  newYearBegin,
  newYearHeadsUp,
  newYearSeason,
  nextMidnight,
  onRealClock,
  roomNow,
} from "../new-year";
import type { LiveNow, Status, Toast } from "./types";

/** A late arrival gets a short count of their own before the fireworks */
const LATE_COUNT_MS = 3400;

/** With this long to go: nothing yet, word of it, or the countdown */
function stageOf(wait: number): "far" | "soon" | "now" {
  if (wait > NEW_YEAR_HEADS_UP_MS) {
    return "far";
  }
  return wait > (NEW_YEAR_COUNT + 1.2) * 1000 ? "soon" : "now";
}

/** New Year, by the clock. Round the turn of the year the room watches for
    each midnight as it comes round the world: word of it a minute before,
    then the countdown, timed so that nought lands on the second. Whoever
    comes in just after still gets the fireworks. Any other time of year
    this does nothing at all. */
export function useNewYear({
  status,
  leaving,
  liveRef,
  playLive,
  clearCards,
  setToast,
}: {
  status: Status;
  leaving: boolean;
  liveRef: RefObject<LiveNow | null>;
  playLive: (name: LiveName, asked?: boolean, when?: LiveWhen) => void;
  /** Puts away whatever card is up: midnight does not wait */
  clearCards: () => void;
  setToast: Dispatch<SetStateAction<Toast | null>>;
}) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: the ref and the state setter passed in from RoomMode are stable
  useEffect(() => {
    if (status !== "ready" || leaving || !newYearSeason()) {
      return;
    }
    let told = 0;
    const tick = window.setInterval(() => {
      const now = roomNow();
      const next = nextMidnight(now);
      if (!next || liveRef.current) {
        return;
      }
      const wait = next.at - now;
      const stage = stageOf(wait);
      if (stage === "soon" && told !== next.at) {
        told = next.at;
        setToast({
          key: Date.now(),
          live: true,
          hold: 7000,
          ...newYearHeadsUp(next),
        });
      }
      if (stage !== "now" || document.visibilityState !== "visible") {
        return;
      }
      newYearBegin(next);
      clearCards();
      playLive("newyear", false, {
        at: wait > 0 ? onRealClock(next.at) : Date.now() + LATE_COUNT_MS,
        year: next.year,
      });
    }, 500);
    return () => window.clearInterval(tick);
  }, [status, leaving, playLive, clearCards]);
}
