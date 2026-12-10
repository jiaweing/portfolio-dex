import { expect, test } from "bun:test";
import {
  inPeriod,
  parsePeriod,
  parseSort,
  periodLabel,
  periodsOf,
  sortPosts,
} from "./blog-list-order";

const post = (slug: string, date: string, title = slug) => ({
  slug,
  date,
  title,
});

const posts = [
  post("b", "2026-04-02", "beta"),
  post("a", "2026-04-20T10:00:00.000+08:00", "Alpha"),
  post("c", "2025-12-31", "charlie"),
];

const slugs = (list: { slug: string }[]) => list.map((p) => p.slug);

test("unknown or missing sort falls back to newest", () => {
  expect(parseSort(null)).toBe("newest");
  expect(parseSort("nope")).toBe("newest");
  expect(parseSort("views")).toBe("views");
});

test("date sorts use the written day", () => {
  expect(slugs(sortPosts(posts, "newest"))).toEqual(["a", "b", "c"]);
  expect(slugs(sortPosts(posts, "oldest"))).toEqual(["c", "b", "a"]);
});

test("most viewed puts missing counts last and ties newest first", () => {
  expect(slugs(sortPosts(posts, "views", { c: 50, b: 50 }))).toEqual([
    "b",
    "c",
    "a",
  ]);
  expect(slugs(sortPosts(posts, "views"))).toEqual(["a", "b", "c"]);
});

test("title sort ignores case", () => {
  expect(slugs(sortPosts(posts, "title"))).toEqual(["a", "b", "c"]);
});

test("sorting leaves the input untouched", () => {
  const before = slugs(posts);
  sortPosts(posts, "oldest");
  expect(slugs(posts)).toEqual(before);
});

test("periods accept a year or a month only", () => {
  expect(parsePeriod("2026")).toBe("2026");
  expect(parsePeriod("2026-04")).toBe("2026-04");
  expect(parsePeriod("2026-4")).toBeNull();
  expect(parsePeriod("all")).toBeNull();
  expect(parsePeriod(null)).toBeNull();
});

test("inPeriod matches years and months", () => {
  expect(inPeriod(posts[1], "2026")).toBe(true);
  expect(inPeriod(posts[1], "2026-04")).toBe(true);
  expect(inPeriod(posts[2], "2026")).toBe(false);
  expect(inPeriod(posts[2], null)).toBe(true);
});

test("periodsOf counts posts per year and month, newest first", () => {
  expect(periodsOf(posts)).toEqual([
    {
      value: "2026",
      count: 2,
      months: [{ value: "2026-04", label: "Apr 2026", count: 2 }],
    },
    {
      value: "2025",
      count: 1,
      months: [{ value: "2025-12", label: "Dec 2025", count: 1 }],
    },
  ]);
});

test("period labels", () => {
  expect(periodLabel("2026")).toBe("2026");
  expect(periodLabel("2025-12")).toBe("Dec 2025");
});
