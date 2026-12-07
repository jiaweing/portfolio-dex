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
import { FIGURE_COUNT } from "../figure-ids";
import type { RoomHandle } from "../scene/core/types";
import type { Sound } from "../scene/sound";
import { readFigures, saveFigures } from "./saved";
import type { Toast } from "./types";

/** The little figures hidden about the room: which are found, and what
    happens when a new one is. Called from RoomMode before the scene is
    built, so the scene starts with what the earlier visits left behind. */
export function useFigures({
  handle,
  audio,
  setToast,
  setTouched,
}: {
  handle: RefObject<RoomHandle | null>;
  audio: RefObject<Sound | null>;
  setToast: Dispatch<SetStateAction<Toast | null>>;
  setTouched: Dispatch<SetStateAction<boolean>>;
}) {
  const [figures, setFigures] = useState<string[]>([]);
  const figuresRef = useRef<string[]>([]);

  useEffect(() => {
    const saved = readFigures();
    figuresRef.current = saved;
    setFigures(saved);
  }, []);

  /** A hidden figure picked up: count it, keep it, and on the last one
      bring out the gold one */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and the state setters passed in from RoomMode are stable
  const collectFigure = useCallback((id: string) => {
    const have = figuresRef.current;
    if (have.includes(id)) {
      return;
    }
    const next = [...have, id];
    figuresRef.current = next;
    setFigures(next);
    setTouched(true);
    saveFigures(next);
    handle.current?.setFigures(next, true);
    if (next.length >= FIGURE_COUNT) {
      audio.current?.fanfare();
      handle.current?.celebrate();
      findEgg("collector");
      setToast({
        key: Date.now(),
        big: true,
        title: "Collector",
        body: `All ${FIGURE_COUNT} little figures found. The gold one is waiting on the drawers.`,
      });
    } else {
      audio.current?.unlock();
      setToast({
        key: Date.now(),
        title: `Figure ${next.length} of ${FIGURE_COUNT} found`,
      });
    }
  }, []);

  /** Starting over: none found. The saved list is cleared by whoever asks. */
  const forgetFigures = useCallback(() => {
    figuresRef.current = [];
    setFigures([]);
  }, []);

  return { figures, figuresRef, collectFigure, forgetFigures };
}
