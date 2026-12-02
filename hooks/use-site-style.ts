"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  applySiteStyle,
  DEFAULT_STYLE,
  readSiteStyle,
  type SiteStyle,
  STYLE_EVENT,
} from "@/lib/site-style";

const subscribe = (onChange: () => void) => {
  window.addEventListener(STYLE_EVENT, onChange);
  return () => window.removeEventListener(STYLE_EVENT, onChange);
};

/** The site's style as the page has it, and a setter that fades the page
    across where the browser supports view transitions */
export function useSiteStyle(): [SiteStyle, (next: SiteStyle) => void] {
  const style = useSyncExternalStore(
    subscribe,
    readSiteStyle,
    () => DEFAULT_STYLE
  );
  const set = useCallback((next: SiteStyle) => {
    if (document.startViewTransition) {
      document.startViewTransition(() => applySiteStyle(next));
    } else {
      applySiteStyle(next);
    }
  }, []);
  return [style, set];
}
