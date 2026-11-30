"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  PACKAGE_MANAGERS,
  type PackageManager,
} from "@/lib/component-docs/commands";

// The chosen package manager is shared by every command block on the page
// and remembered between visits, like the shadcn docs do.

const KEY = "component-docs:pm";
const EVENT = "component-docs:pm-change";

function read(): PackageManager {
  try {
    const value = window.localStorage.getItem(KEY);
    return PACKAGE_MANAGERS.includes(value as PackageManager)
      ? (value as PackageManager)
      : "npx";
  } catch {
    return "npx";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function usePackageManager() {
  const pm = useSyncExternalStore(subscribe, read, () => "npx" as const);
  const setPm = useCallback((next: PackageManager) => {
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [pm, setPm] as const;
}
