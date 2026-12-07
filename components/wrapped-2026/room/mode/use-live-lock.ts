import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useState,
} from "react";
import { FIGURE_COUNT } from "../figure-ids";
import type { Sound } from "../scene/sound";
import { SECRET_COUNT } from "../secrets";
import { readLiveOpen, saveLiveOpen } from "./saved";
import type { Toast } from "./types";

/** One kind of thing to find, as the locked ask lists it */
export interface LockPart {
  id: "finds" | "figures" | "secrets";
  have: number;
  of: number;
}

/** A beat after the last thing is found, so its own card lands first */
const OPEN_AFTER_MS = 900;

/** The ask for a live event is a prize: it stays locked until every find,
    every little figure and every secret in the room is out. Once earned it
    is kept, so starting the finds over does not lock it again. The events
    that come by themselves to someone who stays are not behind it. */
export function useLiveLock({
  found,
  total,
  figures,
  secrets,
  ready,
  quiet,
  audio,
  setToast,
}: {
  found: number;
  total: number;
  figures: number;
  secrets: number;
  /** The room is up */
  ready: boolean;
  /** Something else has the visitor's eye, so the news waits */
  quiet: boolean;
  audio: RefObject<Sound | null>;
  setToast: Dispatch<SetStateAction<Toast | null>>;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(readLiveOpen());
  }, []);

  const parts: LockPart[] = [
    { id: "finds", have: Math.min(found, total), of: total },
    { id: "figures", have: Math.min(figures, FIGURE_COUNT), of: FIGURE_COUNT },
    { id: "secrets", have: Math.min(secrets, SECRET_COUNT), of: SECRET_COUNT },
  ];
  const complete = total > 0 && parts.every((part) => part.have >= part.of);
  const have = parts.reduce((sum, part) => sum + part.have, 0);
  const of = parts.reduce((sum, part) => sum + part.of, 0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the ref and the state setter passed in from RoomMode are stable
  useEffect(() => {
    if (open || !(complete && ready) || quiet) {
      return;
    }
    const t = window.setTimeout(() => {
      saveLiveOpen();
      setOpen(true);
      audio.current?.unlock();
      setToast({
        key: Date.now(),
        big: true,
        hold: 7000,
        title: "Make something happen",
        body: "Every find, every little figure and every secret is out. The locked button beside Back is yours now: press it for a live event, as often as you like.",
      });
    }, OPEN_AFTER_MS);
    return () => window.clearTimeout(t);
  }, [open, complete, ready, quiet]);

  /** Starting over: locked again. The saved word is cleared by whoever asks. */
  const lockAgain = useCallback(() => setOpen(false), []);

  return {
    unlocked: open,
    parts,
    progress: of > 0 ? have / of : 0,
    lockAgain,
  };
}
