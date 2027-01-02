import { type RefObject, useLayoutEffect } from "react";

/** A card takes the keyboard when it opens, so it is read out and Tab goes
    on to its buttons. When it goes, the keyboard is back on the slot it was
    opened from, or on the room itself if the card has no slot. */
export function useCardFocus(card: RefObject<HTMLElement | null>, id: string) {
  useLayoutEffect(() => {
    const el = card.current;
    if (!el) {
      return;
    }
    const room = el.closest<HTMLElement>(".u26-room");
    el.focus({ preventScroll: true });
    return () => {
      if (!el.contains(document.activeElement)) {
        return;
      }
      const slot = room?.querySelector<HTMLElement>(
        `.u26-room-slot[data-item="${id}"]`
      );
      (slot ?? room)?.focus({ preventScroll: true });
    };
  }, [card, id]);
}
