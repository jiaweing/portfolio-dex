"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import { cue, sinceCue } from "./cue";

/** Fast scrolling passes many pages: no more than one detent this often */
const GAP_MS = 60;

/** For the side wheel: a soft detent for each page it passes, pitched by
    which way it turned. Give the ref to the wheel's wrapper; the wheel only
    sounds while a person is on it, not when a page change moves it.
    `current` is the page the wheel rests on. */
export function useWheelTick(
  current: number
): [RefObject<HTMLElement | null>, (index: number) => void] {
  const wrapper = useRef<HTMLElement | null>(null);
  const last = useRef(current);

  useEffect(() => {
    last.current = current;
  }, [current]);

  const tick = useCallback((index: number) => {
    const before = last.current;
    last.current = index;
    if (before === index) {
      return;
    }
    if (!wrapper.current?.matches(":hover, :focus-within")) {
      return;
    }
    if (sinceCue("select") < GAP_MS) {
      return;
    }
    cue("select", {
      direction: index > before ? "forward" : "back",
      emphasis: "subtle",
    });
  }, []);

  return [wrapper, tick];
}
