"use client";

import { useEffect, useState } from "react";
import { EMPTY_INDEX, type SearchIndex } from "@/lib/search-match";

// Projects, posts, setup, books and UI components for site search. The
// server builds the index from the site's content (/api/content/search); it
// is fetched the first time search opens, then kept.

let loading: Promise<SearchIndex> | null = null;

function load(): Promise<SearchIndex> {
  loading ??= fetch("/api/content/search")
    .then((res) => {
      if (!res.ok) {
        throw new Error(`search index ${res.status}`);
      }
      return res.json() as Promise<Partial<SearchIndex>>;
    })
    .then((data) => ({ ...EMPTY_INDEX, ...data }))
    .catch(() => {
      // Asked again on the next open
      loading = null;
      return EMPTY_INDEX;
    });
  return loading;
}

/** The search index, once search has been opened */
export function useSearchContent(open: boolean): SearchIndex {
  const [content, setContent] = useState<SearchIndex>(EMPTY_INDEX);
  useEffect(() => {
    if (!open) {
      return;
    }
    let live = true;
    load().then((next) => {
      if (live) {
        setContent(next);
      }
    });
    return () => {
      live = false;
    };
  }, [open]);
  return content;
}
