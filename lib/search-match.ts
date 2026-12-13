// Site search: the index the server builds from the site's content, and how a
// search scores against it. Pure, so the route, the palette and tests share it.

export type SearchKind = "project" | "post" | "setup" | "book" | "ui";

export interface SearchEntry {
  name: string;
  description: string;
  /** A page on the site, or for a book the page the books shelf links to */
  href: string;
  /** Lower case, accents folded: what a search matches against */
  value: string;
}

export type SearchIndex = Record<SearchKind, SearchEntry[]>;

export const EMPTY_INDEX: SearchIndex = {
  project: [],
  post: [],
  setup: [],
  book: [],
  ui: [],
};

/** Lower case, accents and curly quotes folded, spaces squeezed */
export function fold(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function searchEntry(
  kind: SearchKind,
  name: string,
  description: string,
  href: string,
  keywords: (string | undefined)[] = []
): SearchEntry {
  return {
    name,
    description,
    href,
    value: fold([kind, name, ...keywords].filter(Boolean).join(" ")),
  };
}

/**
 * How well `search` matches `value`: 1 when it starts a word, 0.9 inside a
 * word, 0.8 when every word of it is somewhere, 0.5 for the letters in order,
 * 0 for no match.
 */
export function matchScore(value: string, search: string): number {
  const s = fold(search);
  if (!s) {
    return 1;
  }
  const v = fold(value);
  if (v.startsWith(s) || v.includes(` ${s}`)) {
    return 1;
  }
  if (v.includes(s)) {
    return 0.9;
  }
  const words = s.split(" ");
  if (words.length > 1 && words.every((w) => v.includes(w))) {
    return 0.8;
  }
  let si = 0;
  for (let i = 0; i < v.length && si < s.length; i++) {
    if (v[i] === s[si]) {
      si++;
    }
  }
  return si === s.length ? 0.5 : 0;
}

/** The best few entries for a search, best first. Needs two letters or more */
export function bestEntries(
  entries: SearchEntry[],
  search: string,
  max: number
): SearchEntry[] {
  if (fold(search).length < 2) {
    return [];
  }
  return entries
    .map((entry, i) => ({ entry, i, s: matchScore(entry.value, search) }))
    .filter((h) => h.s >= 0.8)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, max)
    .map((h) => h.entry);
}
