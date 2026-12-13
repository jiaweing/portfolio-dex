/* A value kept in localStorage that components follow with
   useSyncExternalStore: shared by every component on the page, remembered
   between visits, and updated when another tab changes it or the page
   comes back from the back-forward cache. */

import { onPageRestore } from "@/lib/page-restore";
import { loadItem, saveItem } from "@/lib/storage";

interface StoredValue<T> {
  /** The current value, read from storage once and then cached */
  read: () => T;
  /** Saves `value` and tells every subscriber on the page */
  write: (value: T) => void;
  /** useSyncExternalStore subscribe: this tab's writes, other tabs' changes
      to the key, and the page coming back from the back-forward cache */
  subscribe: (onChange: () => void) => () => void;
}

/**
 * `decode` turns the stored string (or null when unset or storage is
 * blocked) into a value; when `decode` throws, the value is `fallback`.
 * Writes that storage refuses last for this page view only.
 */
export function createStoredValue<T>({
  key,
  changeEvent,
  decode,
  encode,
  fallback,
}: {
  key: string;
  changeEvent: string;
  decode: (raw: string | null) => T;
  encode: (value: T) => string;
  fallback: () => T;
}): StoredValue<T> {
  let cache: { value: T } | null = null;

  const read = () => {
    if (cache) {
      return cache.value;
    }
    try {
      cache = { value: decode(loadItem(key)) };
    } catch {
      cache = { value: fallback() };
    }
    return cache.value;
  };

  const write = (value: T) => {
    cache = { value };
    saveItem(key, encode(value));
    window.dispatchEvent(new Event(changeEvent));
  };

  const subscribe = (onChange: () => void) => {
    const onStorage = (e: StorageEvent) => {
      // A null key is another tab clearing all of storage
      if (e.key !== null && e.key !== key) {
        return;
      }
      cache = null;
      onChange();
    };
    // Back or Forward from the cache: the value may have changed on
    // another page meanwhile, with no storage event to say so
    const stopRestore = onPageRestore(() => {
      cache = null;
      onChange();
    });
    window.addEventListener(changeEvent, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      stopRestore();
      window.removeEventListener(changeEvent, onChange);
      window.removeEventListener("storage", onStorage);
    };
  };

  return { read, write, subscribe };
}
