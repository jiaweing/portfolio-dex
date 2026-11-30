/* The site's notes to itself in localStorage: the room's finds and switches,
   reading settings, guestbook ownership, high scores and dismissed notices.
   Private windows, blocked storage and the server may refuse; then a read
   finds nothing, a write is dropped, and the page still works for this
   visit. */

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

/** A saved JSON value, or `fallback` when there is none, it does not parse
    or storage refuses */
export function loadJson<T>(key: string, fallback: T): T {
  const saved = loadItem(key);
  if (!saved) {
    return fallback;
  }
  try {
    return JSON.parse(saved) as T;
  } catch {
    return fallback;
  }
}

export const saveJson = (key: string, value: unknown) =>
  saveItem(key, JSON.stringify(value));

/** A loadList filter that keeps only ids that are in `valid` */
export const within =
  (valid: ReadonlySet<string>) =>
  (id: unknown): id is string =>
    valid.has(id as string);

/** A saved list, keeping only the entries `keep` accepts */
export function loadList<T>(
  key: string,
  keep: (value: unknown) => value is T
): T[] {
  const saved = loadJson<unknown>(key, []);
  return Array.isArray(saved) ? saved.filter(keep) : [];
}

export const saveList = (key: string, list: readonly string[]) =>
  saveJson(key, list);
