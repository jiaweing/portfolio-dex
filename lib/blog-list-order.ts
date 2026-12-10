import { formatDate } from "date-fns";
import { postDay } from "@/lib/content-values";

/* Sort orders and the date filter of the blog list. Both live in the URL
   (`sort` and `date`), so a sorted or filtered list can be shared and
   survives a reload. */

interface Dated {
  date: string;
  title: string;
  slug: string;
}

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "views", label: "Most viewed" },
  { value: "title", label: "A to Z" },
] as const;

export type SortOrder = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortOrder = "newest";

/** The sort in the URL, or the default for a missing or unknown value */
export function parseSort(value: string | null): SortOrder {
  return (
    SORT_OPTIONS.find((option) => option.value === value)?.value ?? DEFAULT_SORT
  );
}

/** Date order keeps posts under month headings; the others are one list */
export function sortsByDate(sort: SortOrder) {
  return sort === "newest" || sort === "oldest";
}

const byDate = (a: Dated, b: Dated) =>
  postDay(a.date).getTime() - postDay(b.date).getTime();

/**
 * A sorted copy of `posts`. Views come from Plausible and may be missing:
 * posts without a count go last, and ties keep newest first, so the list
 * is stable while the counts load.
 */
export function sortPosts<T extends Dated>(
  posts: T[],
  sort: SortOrder,
  views?: Record<string, number>
): T[] {
  const sorted = [...posts];
  switch (sort) {
    case "oldest":
      return sorted.sort(byDate);
    case "views":
      return sorted.sort(
        (a, b) =>
          (views?.[b.slug] ?? 0) - (views?.[a.slug] ?? 0) || byDate(b, a)
      );
    case "title":
      return sorted.sort((a, b) =>
        a.title.localeCompare(b.title, "en", { sensitivity: "base" })
      );
    default:
      return sorted.sort((a, b) => byDate(b, a));
  }
}

/** "2026" for a year or "2026-04" for a month; anything else is no filter */
const PERIOD = /^\d{4}(-\d{2})?$/;

export function parsePeriod(value: string | null): string | null {
  return value && PERIOD.test(value) ? value : null;
}

/** The "2026-04" month a post is dated in, as its author wrote it */
export const postMonth = (date: string) => formatDate(postDay(date), "yyyy-MM");

/** Whether the post falls in the year or month of `period` (null passes all) */
export function inPeriod(post: Pick<Dated, "date">, period: string | null) {
  if (!period) {
    return true;
  }
  if (!post.date) {
    return false;
  }
  return postMonth(post.date).startsWith(period);
}

export interface PeriodMonth {
  value: string;
  label: string;
  count: number;
}

export interface PeriodYear {
  value: string;
  count: number;
  months: PeriodMonth[];
}

/** Years and months that have posts, newest first, with their post counts */
export function periodsOf(posts: Pick<Dated, "date">[]): PeriodYear[] {
  const years = new Map<string, Map<string, number>>();
  for (const post of posts) {
    if (!post.date) {
      continue;
    }
    const month = postMonth(post.date);
    const year = month.slice(0, 4);
    const months = years.get(year) ?? new Map<string, number>();
    months.set(month, (months.get(month) ?? 0) + 1);
    years.set(year, months);
  }
  return [...years.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, months]) => {
      const list = [...months.entries()]
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([value, count]) => ({
          value,
          label: formatDate(postDay(`${value}-01`), "MMM yyyy"),
          count,
        }));
      return {
        value: year,
        count: list.reduce((sum, month) => sum + month.count, 0),
        months: list,
      };
    });
}

/** The label of a period for the filter button: "2026" or "Apr 2026" */
export function periodLabel(period: string) {
  return period.length === 4
    ? period
    : formatDate(postDay(`${period}-01`), "MMM yyyy");
}
