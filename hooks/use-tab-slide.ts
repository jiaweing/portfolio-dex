"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createTabSlide } from "@/lib/tab-slide";

const PHONE = "(max-width: 767px)";

/** The tabs as they stand in the bar, without the ones that are turned off */
const tabsIn = (bar: Element | null | undefined) =>
  [...(bar?.querySelectorAll<HTMLElement>("[data-tab]") ?? [])]
    .filter((el) => !el.matches(":disabled, [aria-disabled='true']"))
    .map((el) => el.dataset.tab ?? "");

/**
 * Tabs that slide on a phone: a finger on the content moves it and the mark on
 * the tabs, and a tap slides them too. Wider screens open a tab at once.
 * components/ui/tab-slide.tsx has the parts that take the result.
 *
 * `onTab` must set `tab` at once. Where the address holds it, write that in
 * place (lib/url-query.ts): a route change comes too late.
 */
export function useTabSlide<T extends string>(options: {
  onTab: (tab: T) => void;
  tab: T;
}) {
  const [beside, setBeside] = useState<string | null>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const now = useRef(options);
  useLayoutEffect(() => {
    now.current = options;
  });
  const [slide] = useState(() =>
    createTabSlide({
      beside: (next) => flushSync(() => setBeside(next)),
      enabled: () => matchMedia(PHONE).matches,
      mark: () => mark.current,
      open: (next, old) =>
        flushSync(() => {
          setBeside(old);
          now.current.onTab(next as T);
        }),
      tab: () => now.current.tab,
      tabs: () => tabsIn(mark.current?.parentElement),
    })
  );
  const frame = useCallback(
    (el: HTMLElement | null) => {
      if (!el) {
        return;
      }
      const detach = slide.attach(el);
      return () => {
        detach();
        setBeside(null);
      };
    },
    [slide]
  );
  const { tab } = options;
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new tab is the reason to look
  useLayoutEffect(() => slide.show(), [slide, tab]);

  return {
    /** The tab whose pane is on the page next to the open one, in a slide */
    beside,
    frame,
    mark,
    /** Whether this tab's pane is on the page now */
    shows: (each: T) => each === tab || each === beside,
    to: slide.to as (tab: T) => void,
  };
}

export type TabSlide<T extends string = string> = ReturnType<
  typeof useTabSlide<T>
>;
