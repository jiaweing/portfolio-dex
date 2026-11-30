import { type RefObject, useEffect } from "react";
import type { RoomHandle } from "../scene/core/types";

/** Tell the camera how much of the screen the card covers */
export function useCardInsets(
  handle: RefObject<RoomHandle | null>,
  card: RefObject<HTMLElement | null>,
  selected: string | null,
  ready: boolean
) {
  useEffect(() => {
    const room = handle.current;
    if (!(room && ready)) {
      return;
    }
    const measure = () => {
      const el = card.current;
      if (!(el && selected)) {
        room.setInsets(0, 0);
        return;
      }
      // Layout sizes, so the card's entrance does not skew the reading
      if (window.innerWidth >= 900) {
        room.setInsets(el.offsetLeft + el.offsetWidth, 0);
      } else {
        room.setInsets(0, Math.max(0, window.innerHeight - el.offsetTop));
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [handle, card, selected, ready]);
}

/** Escape puts the card back first, then leaves the room */
export function useEscape(act: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        act();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act]);
}
