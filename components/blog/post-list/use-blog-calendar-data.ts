import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  formatDate,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { useMemo } from "react";
import type { BlogPost } from "@/lib/content";

// Posts grouped by day and the month grid for the calendar view.
export function useBlogCalendarData(
  posts: BlogPost[],
  selectedTags: string[],
  selectedPostTags: string[],
  calendarDate: Date,
  selectedDay: Date | null
) {
  const postsByDay = useMemo(() => {
    const map = new Map<string, BlogPost[]>();
    for (const post of posts) {
      if (!post.date) continue;
      const key = formatDate(new Date(post.date), "yyyy-MM-dd");
      const existing = map.get(key);
      if (existing) {
        existing.push(post);
      } else {
        map.set(key, [post]);
      }
    }
    return map;
  }, [posts]);

  const filteredPostsByDay = useMemo(() => {
    if (selectedTags.length === 0 && selectedPostTags.length === 0)
      return postsByDay;
    const map = new Map<string, BlogPost[]>();
    for (const [key, dayPosts] of postsByDay) {
      const filtered = dayPosts.filter((post) => {
        const matchesCat =
          selectedTags.length === 0 ||
          selectedTags.some((tag) => post.tags?.includes(tag));
        const matchesPostTags =
          selectedPostTags.length === 0 ||
          selectedPostTags.some((tag) => post.postTags?.includes(tag));
        return matchesCat && matchesPostTags;
      });
      if (filtered.length > 0) map.set(key, filtered);
    }
    return map;
  }, [postsByDay, selectedTags, selectedPostTags]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(calendarDate);
    const monthEnd = endOfMonth(calendarDate);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [calendarDate]);

  const selectedDayPosts = useMemo(() => {
    if (!selectedDay) return [];
    const key = formatDate(selectedDay, "yyyy-MM-dd");
    return filteredPostsByDay.get(key) ?? [];
  }, [selectedDay, filteredPostsByDay]);

  const currentMonthPostCount = useMemo(() => {
    const monthKey = formatDate(calendarDate, "yyyy-MM");
    let count = 0;
    for (const [key, dayPosts] of filteredPostsByDay) {
      if (key.startsWith(monthKey)) count += dayPosts.length;
    }
    return count;
  }, [calendarDate, filteredPostsByDay]);

  const { minMonth, maxMonth } = useMemo(() => {
    const dates = posts
      .filter((p) => p.date)
      .map((p) => startOfMonth(new Date(p.date!)));
    const min =
      dates.length > 0
        ? dates.reduce((a, b) => (a < b ? a : b))
        : startOfMonth(new Date());
    return { minMonth: min, maxMonth: startOfMonth(new Date()) };
  }, [posts]);

  return {
    postsByDay,
    filteredPostsByDay,
    calendarDays,
    selectedDayPosts,
    currentMonthPostCount,
    minMonth,
    maxMonth,
  };
}
