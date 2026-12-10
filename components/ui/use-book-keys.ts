"use client";

import { type RefObject, useEffect, useId } from "react";

/* Two open books can share a page (the passport and the guestbook both sit
   on the home page), so only one of them answers the keys: the one the
   reader opened, pressed or tabbed into last. */
let activeBook: string | null = null;

/** The arrow keys turn the pages of an open book, and Escape shuts it */
export function useBookKeys(
  box: RefObject<HTMLElement | null>,
  open: boolean,
  next: () => void,
  prev: () => void,
  go: (at: number) => void
) {
  const id = useId();

  // Opening a book makes it the one the keys are for
  useEffect(() => {
    if (open) {
      activeBook = id;
    } else if (activeBook === id) {
      activeBook = null;
    }
  }, [open, id]);

  // So does pressing on it or moving focus into it
  useEffect(() => {
    const el = box.current;
    if (!el) {
      return;
    }
    const claim = () => {
      activeBook = id;
    };
    el.addEventListener("pointerdown", claim);
    el.addEventListener("focusin", claim);
    return () => {
      el.removeEventListener("pointerdown", claim);
      el.removeEventListener("focusin", claim);
      if (activeBook === id) {
        activeBook = null;
      }
    };
  }, [box, id]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const keys: Record<string, () => void> = {
      ArrowRight: next,
      ArrowLeft: prev,
      Escape: () => go(0),
    };
    const onKey = (e: KeyboardEvent) => {
      if (activeBook !== id) {
        return;
      }
      const target = e.target as HTMLElement | null;
      // Keys typed into a field are not for it
      if (target?.closest("input,textarea,select,[contenteditable=true]")) {
        return;
      }
      // Nor are keys in a dialog over the book. When the book itself sits in
      // a dialog, as on the home page, the arrows still turn it and Escape
      // is left to the dialog to close.
      const dialog = [...document.querySelectorAll("[role=dialog]")].at(-1);
      const inDialog = Boolean(box.current && dialog?.contains(box.current));
      if (dialog && (!inDialog || e.key === "Escape")) {
        return;
      }
      keys[e.key]?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [box, open, next, prev, go, id]);
}
