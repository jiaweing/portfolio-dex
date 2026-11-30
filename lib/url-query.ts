/* Page state kept in the URL query: filters and search boxes that survive a
   reload and follow back and forward. */
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type QueryEdit = (params: URLSearchParams) => void;

/**
 * The current query, and `updateQuery`, which applies `edit` to a copy of it
 * and replaces the URL in place without scrolling.
 */
export function useUrlQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateQuery = useCallback(
    (edit: QueryEdit) => {
      const params = new URLSearchParams(searchParams.toString());
      edit(params);
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [searchParams, router, pathname]
  );

  return { searchParams, updateQuery };
}

/** A comma separated query param as a list, trimmed, with empty items dropped */
export function useListParam(
  searchParams: ReturnType<typeof useSearchParams>,
  key: string
) {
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
  searchParams: ReturnType<typeof useSearchParams>,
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
