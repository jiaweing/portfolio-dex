/* Page state kept in the URL query: filters and search boxes that survive a
   reload and follow back and forward.

   The query is read from the address bar, not from Next's useSearchParams.
   A page that calls useSearchParams cannot be rendered on the server at all:
   the whole page was left out of the HTML and drawn in the browser. Read
   this way, the server renders the page as it is with no query, and the
   browser applies the query right after. */
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type QueryEdit = (params: URLSearchParams) => void;

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const readQuery = () => window.location.search;
const noQuery = () => "";

/**
 * Renders nothing. Next changes the address without an event when a link or
 * the router moves to the same page with another query; this tells
 * useUrlQuery to read it again. Put it once on a page that uses the hook,
 * inside its own <Suspense>, so only this is left to the browser.
 */
export function UrlQuerySync() {
  const searchParams = useSearchParams();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the query is the trigger, each listener reads the address itself
  useEffect(() => {
    for (const listener of listeners) {
      listener();
    }
  }, [searchParams]);
  return null;
}

/**
 * The current query, and `updateQuery`, which applies `edit` to a copy of it
 * and replaces the URL in place without scrolling.
 */
export function useUrlQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSyncExternalStore(subscribe, readQuery, noQuery);
  const searchParams = useMemo(() => new URLSearchParams(query), [query]);

  const updateQuery = useCallback(
    (edit: QueryEdit) => {
      const params = new URLSearchParams(window.location.search);
      edit(params);
      const next = params.toString();
      router.replace(next ? `${pathname}?${next}` : pathname, {
        scroll: false,
      });
    },
    [router, pathname]
  );

  return { searchParams, updateQuery };
}

/**
 * Sets `key` to `value`, or drops it when `value` is empty, in the address
 * bar in place: no navigation and no server request. Next keeps its router
 * in step with history.replaceState, so back, forward and reload come back
 * to this query. useUrlQuery has the new one before this returns. Call it from
 * the handler that changed the value, not from an effect, so a page opening
 * with a query does not wipe it.
 */
export function replaceQueryParam(key: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value) {
    url.searchParams.set(key, value);
  } else {
    url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url);
  for (const listener of listeners) {
    listener();
  }
}

/** A comma separated query param as a list, trimmed, with empty items dropped */
export function useListParam(searchParams: URLSearchParams, key: string) {
  return useMemo(() => {
    const value = searchParams.get(key);
    if (!value) {
      return [];
    }
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }, [searchParams, key]);
}

/** Sets `key` to `list` with `value` added or removed, and drops `key` once the list is empty */
export function toggleListParam(
  params: URLSearchParams,
  key: string,
  list: string[],
  value: string
) {
  const next = list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
  if (next.length > 0) {
    params.set(key, next.join(","));
  } else {
    params.delete(key);
  }
}

/**
 * The text of a search box backed by the `search` query param. Typing writes
 * the param 300 ms after the last key, and back or forward puts the URL's
 * value back in the box. `urlSearch` is the value the URL holds now.
 */
export function useSearchParamInput(
  searchParams: URLSearchParams,
  updateQuery: (edit: QueryEdit) => void
) {
  const urlSearch = searchParams.get("search") ?? "";
  const [inputValue, setInputValue] = useState(urlSearch);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setInputValue(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (inputValue !== urlSearch) {
        updateQuery((params) => {
          if (inputValue.trim().length > 0) {
            params.set("search", inputValue);
          } else {
            params.delete("search");
          }
        });
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [inputValue, urlSearch, updateQuery]);

  return { urlSearch, inputValue, setInputValue };
}
