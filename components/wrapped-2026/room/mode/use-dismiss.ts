import { type RefObject, useEffect, useRef } from "react";

/** A list that dropped out of a pill goes away on Escape or a press outside
    it. Escape shuts the list and only the list: the room hears it otherwise. */
export function useDismiss(
  open: boolean,
  box: RefObject<HTMLElement | null>,
  onDismiss: () => void
) {
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        // The list goes, so the keyboard is back on the pill it came from
        if (box.current?.contains(document.activeElement)) {
          box.current.querySelector("button")?.focus();
        }
        dismiss.current();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) {
        dismiss.current();
      }
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onDown, true);
    };
  }, [open, box]);
}
