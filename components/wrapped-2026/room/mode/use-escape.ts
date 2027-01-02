import { useEffect } from "react";

/** Escape puts the card back first, then leaves the room. An Escape that
    already shut a dialog over the room is spent. */
export function useEscape(act: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        act();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act]);
}
