import { formatDate } from "date-fns";
import type { BlogPost } from "@/lib/content";
import { postDay } from "@/lib/content-values";

export interface MonthGroup<T> {
  label: string;
  posts: T[];
}

/** Posts under "Jan 2026" style month labels, in the order they come;
    undated posts go under "Unknown" */
export function groupByMonth<T extends Pick<BlogPost, "date">>(
  posts: T[]
): MonthGroup<T>[] {
  const groups: MonthGroup<T>[] = [];
  for (const post of posts) {
    const label = post.date
      ? formatDate(postDay(post.date), "MMM yyyy")
      : "Unknown";
    const existing = groups.find((group) => group.label === label);
    if (existing) {
      existing.posts.push(post);
    } else {
      groups.push({ label, posts: [post] });
    }
  }
  return groups;
}
