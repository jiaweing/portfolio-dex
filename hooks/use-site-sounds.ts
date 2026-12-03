"use client";

import { useSyncExternalStore } from "react";
import { readSounds, SOUNDS_EVENT, saveSounds } from "@/lib/site-sounds";

const subscribe = (onChange: () => void) => {
  window.addEventListener(SOUNDS_EVENT, onChange);
  return () => window.removeEventListener(SOUNDS_EVENT, onChange);
};

/** Whether the interface sounds are on, and a setter that remembers it */
export function useSiteSounds(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, readSounds, () => true);
  return [on, saveSounds];
}
