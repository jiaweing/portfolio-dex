"use client";

import { useEffect, useState } from "react";

// Projects, posts and setup items for site search. Loaded the first time
// search opens, from the same content API the lists use, then kept.

export interface SearchHit {
  kind: "project" | "post" | "setup";
  name: string;
  description: string;
  href: string;
  /** What the search matches against */
  value: string;
}

interface SearchContent {
  projects: SearchHit[];
  posts: SearchHit[];
  setup: SearchHit[];
}

const EMPTY: SearchContent = { projects: [], posts: [], setup: [] };

let loading: Promise<SearchContent> | null = null;

async function list<T>(url: string, key: string): Promise<T[]> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`${url} ${res.status}`);
  }
  const data = (await res.json()) as Record<string, T[] | undefined>;
  return data[key] ?? [];
}

function load(): Promise<SearchContent> {
  loading ??= Promise.all([
    list<{ slug: string; title: string; description?: string; year?: string }>(
      "/api/content/projects",
      "projects"
    ),
    list<{ slug: string; title: string; date?: string }>(
      "/api/content/blog",
      "posts"
    ),
    list<{ slug: string; name: string; category?: string; brand?: string }>(
      "/api/content/stack",
      "items"
    ),
  ])
    .then(([projects, posts, setup]) => ({
      projects: projects.map((p) => ({
        kind: "project" as const,
        name: p.title,
        description: [p.year, p.description].filter(Boolean).join(", "),
        href: `/projects/${p.slug}`,
        value: `project ${p.title} ${p.slug}`,
      })),
      posts: posts.map((p) => ({
        kind: "post" as const,
        name: p.title,
        description: p.date?.slice(0, 10) ?? "",
        href: `/blog/${p.slug}`,
        value: `post ${p.title} ${p.slug}`,
      })),
      setup: setup.map((s) => ({
        kind: "setup" as const,
        name: s.name,
        description: s.category ?? "",
        href: `/setup/${s.slug}`,
        value: `setup ${s.name} ${s.brand ?? ""} ${s.slug}`,
      })),
    }))
    .catch(() => {
      // Asked again on the next open
      loading = null;
      return EMPTY;
    });
  return loading;
}

/** Projects, posts and setup items, once search has been opened */
export function useSearchContent(open: boolean): SearchContent {
  const [content, setContent] = useState<SearchContent>(EMPTY);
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

/** The best few hits for a search, best first. Needs two letters or more */
export function bestHits(
  hits: SearchHit[],
  search: string,
  score: (value: string, search: string) => number,
  max: number
): SearchHit[] {
  if (search.trim().length < 2) {
    return [];
  }
  return hits
    .map((hit) => ({ hit, s: score(hit.value, search) }))
    .filter((h) => h.s >= 0.8)
    .sort((a, b) => b.s - a.s)
    .slice(0, max)
    .map((h) => h.hit);
}
