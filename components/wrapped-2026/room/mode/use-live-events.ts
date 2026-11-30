import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { findEgg } from "@/lib/easter-eggs";
import { prefersReducedMotion } from "@/lib/motion";
import {
  LIVE_CHANCE,
  LIVE_COPY,
  LIVE_LATEST_MS,
  LIVE_QUIET_MS,
  type LiveName,
  type LiveStep,
  liveForced,
  liveMarkPlayed,
  liveMarkSeen,
  liveNextRoll,
  livePick,
  liveRested,
  liveVisit,
} from "../live";
import { duckMusic } from "../music/bus";
import type { RoomHandle } from "../scene/core/types";
import type { Sound } from "../scene/sound";
import type { LiveNow, Status, Toast } from "./types";

/** The room's music steps back for an event, a little longer than any lasts */
const LIVE_DUCK = { level: 0.4, ms: 34_000 };

/** The room's live events: showing, awarding, playing, skipping and when one
    happens. Called from RoomMode at the same point its hooks used to sit. */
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

  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const showLive = useCallback((next: LiveNow | null) => {
    liveRef.current = next;
    setLive(next);
  }, []);

  /** It happened and they were there: the card, the egg and a souvenir */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const awardLive = useCallback((name: LiveName, asked: boolean) => {
    handle.current?.setSouvenirs(liveMarkSeen(name));
    findEgg("witness");
    audio.current?.fanfare();
    setToast({
      key: Date.now(),
      big: true,
      hold: 7000,
      title: "You were there",
      body: asked ? LIVE_COPY[name].asked : LIVE_COPY[name].seen,
    });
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
        duckMusic(1, 0);
        if (began) {
          awardLive(name, asked);
        }
        return;
      }
      showLive({ name, step, asked });
      if (step === "body") {
        audio.current?.swell();
      }
    },
    [awardLive, showLive]
  );

  const calm = useRef(0);
  useEffect(() => () => window.clearTimeout(calm.current), []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  const playLive = useCallback(
    (name: LiveName, asked = false) => {
      const room = handle.current;
      if (!room || liveRef.current || calm.current) {
        return;
      }
      liveVisit.played = true;
      audio.current?.omen();
      if (prefersReducedMotion()) {
        // With motion turned off: no camera and no dipping lights, just word of it
        setToast({
          key: Date.now(),
          live: true,
          hold: 3800,
          title: "Something just happened",
          body: LIVE_COPY[name].calm,
        });
        calm.current = window.setTimeout(() => {
          calm.current = 0;
          awardLive(name, asked);
        }, 4000);
        return;
      }
      showLive({ name, step: "warn", asked });
      duckMusic(LIVE_DUCK.level, LIVE_DUCK.ms);
      setHover(null);
      setToast({
        key: Date.now(),
        live: true,
        hold: 3000,
        title: "Something's happening...",
      });
      room.playLive(name);
    },
    [awardLive, showLive]
  );

  /** Any press or Escape ends it, once it has properly begun */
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

  return { onLive, playLive, skipLive };
}
