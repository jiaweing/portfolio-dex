/* The room's notes to itself in localStorage: what was found, what was seen
   and which switches were turned off. Private windows and blocked storage
   may refuse; then a read finds nothing, a write is dropped, and the room
   still works for this visit. */

/** A saved value, or null when there is none or storage refuses */
export function loadItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveItem(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage refused: it still counts for this visit
  }
}

export function removeItem(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing was saved, so there is nothing to clear
  }
}

/** A saved list, keeping only the entries `keep` accepts */
export function loadList<T>(
  key: string,
  keep: (value: unknown) => value is T
): T[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved) ? saved.filter(keep) : [];
  } catch {
    return [];
  }
}

export const saveList = (key: string, list: readonly string[]) =>
  saveItem(key, JSON.stringify(list));
