"use client";

import { useSyncExternalStore } from "react";
import { onPageRestore } from "@/lib/page-restore";
import {
  readSounds,
  rereadSounds,
  SOUNDS_EVENT,
  saveSounds,
} from "@/lib/site-sounds";

// Changes on this page, and a page back from the back-forward cache, where
// another page may have changed the setting meanwhile
const subscribe = (onChange: () => void) => {
  const stopRestore = onPageRestore(() => {
    rereadSounds();
    onChange();
  });
  window.addEventListener(SOUNDS_EVENT, onChange);
  return () => {
    stopRestore();
    window.removeEventListener(SOUNDS_EVENT, onChange);
  };
};

/** Whether the interface sounds are on, and a setter that remembers it */
export function useSiteSounds(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, readSounds, () => true);
  return [on, saveSounds];
}
