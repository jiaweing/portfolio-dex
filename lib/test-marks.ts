// sessionStorage in memory, for the tests of the reload guards.

import type { ReloadMarks } from "./fresh-build";

/** Reload marks kept in memory; `keys` lists what was marked. */
export function memoryMarks(): ReloadMarks & { keys: () => string[] } {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    keys: () => [...items.keys()],
    setItem: (key, value) => {
      items.set(key, value);
    },
  };
}
