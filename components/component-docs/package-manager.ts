"use client";

import { useSyncExternalStore } from "react";
import {
  PACKAGE_MANAGERS,
  type PackageManager,
} from "@/lib/component-docs/commands";
import { createStoredValue } from "@/lib/stored-value";

// The chosen package manager is shared by every command block on the page
// and remembered between visits, like the shadcn docs do.

const choice = createStoredValue<PackageManager>({
  key: "component-docs:pm",
  changeEvent: "component-docs:pm-change",
  decode: (value) =>
    PACKAGE_MANAGERS.includes(value as PackageManager)
      ? (value as PackageManager)
      : "npx",
  encode: (value) => value,
  fallback: () => "npx",
});

export function usePackageManager() {
  const pm = useSyncExternalStore(
    choice.subscribe,
    choice.read,
    () => "npx" as const
  );
  return [pm, choice.write] as const;
}
