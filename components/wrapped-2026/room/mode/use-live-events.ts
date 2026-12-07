import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { findEgg } from "@/lib/easter-eggs";
import { prefersReducedMotion } from "@/lib/motion";
import {
  LIVE_CHANCE,
  LIVE_LATEST_MS,
  LIVE_QUIET_MS,
  type LiveBeat,
  type LiveName,
  type LiveStep,
  type LiveWhen,
  liveForced,
  liveLines,
  liveMarkPlayed,
  liveMarkSeen,
  liveNextRoll,
  livePick,
  liveRested,
  liveSeen,
  liveVisit,
} from "../live";
import { duckMusic } from "../music/bus";
import {
  NEW_YEAR_COUNT,
  newYearLines,
  newYearNow,
  newYearYear,
} from "../new-year";
import type { RoomHandle } from "../scene/core/types";
import type { Sound } from "../scene/sound";
import type { LiveCall, LiveNow, Status, Toast } from "./types";

/** The room's music steps back for an event, a little longer than any lasts */
const LIVE_DUCK = { level: 0.3, ms: 30_000 };

/** New Year always keeps to the clock: asked for, its countdown starts now */
const timed = (name: LiveName, when?: LiveWhen): LiveWhen | undefined =>
  when ??
  (name === "newyear"
    ? { at: Date.now() + (NEW_YEAR_COUNT + 0.6) * 1000, year: newYearYear() }
    : undefined);

/** The room's live events: showing, awarding, playing, skipping, what is
    called out as one goes along, and when one happens. Called from RoomMode
    at the same point its hooks used to sit. */
export function useLiveEvents({
  handle,
  audio,
  stage,
  liveRef,
  busyRef,
  setLive,
  setToast,
  setHover,
  status,
  leaving,
}: {
  handle: RefObject<RoomHandle | null>;
  audio: RefObject<Sound | null>;
  stage: RefObject<HTMLDivElement | null>;
  liveRef: RefObject<LiveNow | null>;
  busyRef: RefObject<boolean>;
  setLive: Dispatch<SetStateAction<LiveNow | null>>;
  setToast: Dispatch<SetStateAction<Toast | null>>;
  setHover: Dispatch<SetStateAction<string | null>>;
  status: Status;
  leaving: boolean;
}) {
  /* ---------- Live events ---------- */

  const [call, setCall] = useState<LiveCall | null>(null);
  const calls = useRef(0);

  /** Every event this visitor has been there for, on any visit */
  const [seen, setSeen] = useState<LiveName[]>([]);
  useEffect(() => setSeen(liveSeen()), []);
  useEffect(() => {
    if (!call) {
      return;
    }
    const t = window.setTimeout(() => setCall(null), call.count ? 950 : 1700);
    return () => window.clearTimeout(t);
  }, [call]);

  /** A beat of the event: its sound, and its word across the room */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const onBeat = useCallback((beat: LiveBeat) => {
    if (beat.sfx) {
      audio.current?.live(beat.sfx);
    }
    if (beat.say) {
      calls.current += 1;
      setCall({
        key: calls.current,
        // Whose midnight it is, which only the interface knows
        text: beat.say === "{place}" ? newYearLines().place : beat.say,
        count: Boolean(beat.count),
      });
    }
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const showLive = useCallback((next: LiveNow | null) => {
    liveRef.current = next;
    setLive(next);
  }, []);

  /** It happened and they were there: the card, the egg and a souvenir */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const awardLive = useCallback((name: LiveName, asked: boolean) => {
    const nowSeen = liveMarkSeen(name);
    setSeen(nowSeen);
    handle.current?.setSouvenirs(nowSeen);
    findEgg("witness");
    audio.current?.fanfare();
    const lines = liveLines(name);
    setToast({
      key: Date.now(),
      big: true,
      hold: 7000,
      title: "You were there",
      body: asked ? lines.asked : lines.seen,
    });
    newYearNow.moment = null;
  }, []);

  /** What the scene reports as an event goes along */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const onLive = useCallback(
    (step: LiveStep, name: LiveName) => {
      const asked = liveRef.current?.asked ?? false;
      if (step === "end") {
        // Skipped before it began: nothing was seen, so nothing is won
        const began = liveRef.current?.step !== "warn";
        showLive(null);
        setCall(null);
        duckMusic(1, 0);
        if (began) {
          awardLive(name, asked);
        }
        return;
      }
      showLive({ name, step, asked });
      if (step === "outro") {
        setCall(null);
      }
    },
    [awardLive, showLive]
  );

  const calm = useRef(0);
  useEffect(() => () => window.clearTimeout(calm.current), []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const playLive = useCallback(
    (name: LiveName, asked = false, when?: LiveWhen) => {
      const room = handle.current;
      if (!room || liveRef.current || calm.current) {
        return;
      }
      liveVisit.played = true;
      if (prefersReducedMotion()) {
        // With motion turned off: no camera and no dipping lights, just word of it
        setToast({
          key: Date.now(),
          live: true,
          hold: 3800,
          title:
            name === "newyear" ? "Happy New Year" : "Something just happened",
          body: liveLines(name).calm,
        });
        calm.current = window.setTimeout(() => {
          calm.current = 0;
          awardLive(name, asked);
        }, 4000);
        return;
      }
      // No note this time: the countdown says it
      showLive({ name, step: "warn", asked });
      duckMusic(LIVE_DUCK.level, LIVE_DUCK.ms);
      setHover(null);
      setToast(null);
      room.playLive(name, timed(name, when));
    },
    [awardLive, showLive]
  );

  /** Any press or Escape ends it, once the countdown is done */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const skipLive = useCallback(() => {
    if (liveRef.current?.step === "body") {
      handle.current?.stopLive();
    }
  }, []);

  // When one happens. Only time spent looking at the room counts: the tab in
  // front and the room on screen. Nothing for three minutes, then the dice
  // every 30 to 60 seconds, so it lands somewhere between three and eight
  // minutes in. Once a visit, and not again for a day.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  useEffect(() => {
    const root = stage.current;
    if (!(root && status === "ready") || leaving) {
      return;
    }
    const forced = liveForced();
    if (forced) {
      if (liveVisit.played) {
        return;
      }
      const t = window.setTimeout(
        () => playLive(forced === "any" ? livePick() : forced),
        1500
      );
      return () => window.clearTimeout(t);
    }
    if (liveVisit.played || !liveRested()) {
      return;
    }
    let onScreen = true;
    const watch = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
    });
    watch.observe(root);
    let next =
      liveVisit.ms < LIVE_QUIET_MS
        ? LIVE_QUIET_MS
        : liveVisit.ms + liveNextRoll();
    const tick = window.setInterval(() => {
      if (
        liveVisit.played ||
        document.visibilityState !== "visible" ||
        !onScreen
      ) {
        return;
      }
      liveVisit.ms += 1000;
      if (liveVisit.ms < next) {
        return;
      }
      if (busyRef.current) {
        next = liveVisit.ms + 4000;
        return;
      }
      if (Math.random() < LIVE_CHANCE || liveVisit.ms >= LIVE_LATEST_MS) {
        liveMarkPlayed();
        playLive(livePick());
      } else {
        next = liveVisit.ms + liveNextRoll();
      }
    }, 1000);
    return () => {
      window.clearInterval(tick);
      watch.disconnect();
    };
  }, [status, leaving, playLive]);

  /** Starting over: none seen. The saved list is cleared by whoever asks. */
  const forgetLive = useCallback(() => {
    window.clearTimeout(calm.current);
    calm.current = 0;
    setSeen([]);
  }, []);

  return { onLive, onBeat, call, playLive, skipLive, seen, forgetLive };
}
