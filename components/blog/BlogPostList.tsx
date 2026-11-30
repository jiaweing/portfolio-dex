"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDate, isSameDay, startOfMonth } from "date-fns";
import { CalendarDays, List } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BlogPostCalendar } from "@/components/blog/post-list/blog-post-calendar";
import { BlogPostListFilters } from "@/components/blog/post-list/blog-post-list-filters";
import { BlogPostListView } from "@/components/blog/post-list/blog-post-list-view";
import { PAGE_SIZE } from "@/components/blog/post-list/constants";
import { useBlogCalendarData } from "@/components/blog/post-list/use-blog-calendar-data";
import { useBlogTagStats } from "@/components/blog/post-list/use-blog-tag-stats";
import { RssFeedLink } from "@/components/blog/rss-feed-link";
import { ScrollProgress } from "@/components/core/scroll-progress";
import { SeasonalEmoji } from "@/components/SeasonalEmoji";
import { FadeIn } from "@/components/ui/fade-in";
import { Toggle } from "@/components/ui/toggle";
import type { BlogPost } from "@/lib/content";
import { matchesSelection } from "@/lib/facets";
import {
  toggleListParam,
  useListParam,
  useSearchParamInput,
  useUrlQuery,
} from "@/lib/url-query";

const VIEW_MODES = [
  { mode: "list", label: "List view", icon: <List /> },
  { mode: "calendar", label: "Calendar view", icon: <CalendarDays /> },
] as const;

interface BlogPostListProps {
  allPosts: BlogPost[];
  ssrGeneratedAt: number;
}

export function BlogPostList({ allPosts, ssrGeneratedAt }: BlogPostListProps) {
  const { searchParams, updateQuery } = useUrlQuery();
  const {
    urlSearch: search,
    inputValue,
    setInputValue,
  } = useSearchParamInput(searchParams, updateQuery);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const viewMode = (
    searchParams.get("view") === "calendar" ? "calendar" : "list"
  ) as "list" | "calendar";

  const setViewMode = (mode: "list" | "calendar") =>
    updateQuery((params) => {
      if (mode === "calendar") {
        params.set("view", "calendar");
      } else {
        params.delete("view");
      }
    });
  const [calendarDate, setCalendarDate] = useState(() =>
    startOfMonth(new Date())
  );
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(() => new Date().getFullYear());

  const selectedTags = useListParam(searchParams, "category");
  const selectedPostTags = useListParam(searchParams, "tags");

  const { data } = useQuery<{ posts: BlogPost[]; generatedAt: number }>({
    queryKey: ["blog-posts-full"],
    queryFn: async () => {
      const res = await fetch("/api/content/blog");
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
    initialData: { posts: allPosts, generatedAt: ssrGeneratedAt },
    initialDataUpdatedAt: ssrGeneratedAt,
    staleTime: 1_800_000,
  });

  const posts = data.posts;

  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setDisplayCount(PAGE_SIZE);
  }, [search, selectedTags.join(","), selectedPostTags.join(",")]);

  const { allTags, allPostTags, tagColors, tagCounts, postTagCounts } =
    useBlogTagStats(posts, selectedTags, selectedPostTags);

  const [tagsExpanded, setTagsExpanded] = useState(
    () => selectedPostTags.length > 0
  );

  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedTags.length > 0 ||
    selectedPostTags.length > 0;

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        search.length === 0 ||
        post.title.toLowerCase().includes(search) ||
        post.description.toLowerCase().includes(search) ||
        post.tags?.some((t) => t.toLowerCase().includes(search));
      const matchesTags = matchesSelection(selectedTags, (t) =>
        post.tags?.includes(t)
      );
      const matchesPostTags = matchesSelection(selectedPostTags, (t) =>
        post.postTags?.includes(t)
      );
      return matchesSearch && matchesTags && matchesPostTags;
    });
  }, [posts, search, selectedTags, selectedPostTags]);

  const visiblePosts = filteredPosts.slice(0, displayCount);
  const hasMore = displayCount < filteredPosts.length;

  const { pinnedPosts, groups } = useMemo(() => {
    const pinned: BlogPost[] = [];
    const grouped: { label: string; posts: BlogPost[] }[] = [];

    if (!hasActiveFilters) {
      for (const post of posts) {
        if (post.pinned) pinned.push(post);
      }
    }

    for (const post of visiblePosts) {
      const label = post.date
        ? formatDate(new Date(post.date), "MMM yyyy")
        : "Unknown";
      const existing = grouped.find((group) => group.label === label);
      if (existing) {
        existing.posts.push(post);
      } else {
        grouped.push({ label, posts: [post] });
      }
    }

    return { pinnedPosts: pinned, groups: grouped };
  }, [visiblePosts, posts, hasActiveFilters]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setDisplayCount((c) => c + PAGE_SIZE);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore]);

  const {
    postsByDay,
    filteredPostsByDay,
    calendarDays,
    selectedDayPosts,
    currentMonthPostCount,
    minMonth,
    maxMonth,
  } = useBlogCalendarData(
    posts,
    selectedTags,
    selectedPostTags,
    calendarDate,
    selectedDay
  );

  const toggleTag = (tag: string) =>
    updateQuery((params) =>
      toggleListParam(params, "category", selectedTags, tag)
    );

  const togglePostTag = (tag: string) =>
    updateQuery((params) =>
      toggleListParam(params, "tags", selectedPostTags, tag)
    );

  const stepMonth = (by: number) => {
    setCalendarDate((d) => {
      const next = new Date(d);
      next.setMonth(next.getMonth() + by);
      return startOfMonth(next);
    });
    setSelectedDay(null);
  };

  const handleDayClick = (day: Date) => {
    const key = formatDate(day, "yyyy-MM-dd");
    if (!postsByDay.has(key)) return;
    setSelectedDay((prev) => (prev && isSameDay(prev, day) ? null : day));
  };

  const canGoPrev = calendarDate > minMonth;
  const canGoNext = calendarDate < maxMonth;

  return (
    <div className="space-y-6 pt-3 pb-10 text-sm leading-relaxed">
      <ScrollProgress className="fixed top-0 left-0 z-50 w-full bg-[#0090FF]" />
      <FadeIn delay={0}>
        <div className="mb-4 flex items-center gap-2">
          <h3 className="flex items-center gap-1.5 font-semibold">
            writing
            <SeasonalEmoji size={16} />
          </h3>
          <RssFeedLink />
          <div className="ml-auto flex shrink-0 items-center">
            {VIEW_MODES.map(({ mode, label, icon }) => (
              <Toggle
                aria-label={label}
                key={mode}
                onPressedChange={() => setViewMode(mode)}
                pressed={viewMode === mode}
                size="sm"
              >
                {icon}
              </Toggle>
            ))}
          </div>
        </div>
      </FadeIn>

      <BlogPostListFilters
        allPostTags={allPostTags}
        allTags={allTags}
        hasActiveFilters={hasActiveFilters}
        inputValue={inputValue}
        postTagCounts={postTagCounts}
        selectedPostTags={selectedPostTags}
        selectedTags={selectedTags}
        setInputValue={setInputValue}
        setTagsExpanded={setTagsExpanded}
        tagColors={tagColors}
        tagCounts={tagCounts}
        tagsExpanded={tagsExpanded}
        togglePostTag={togglePostTag}
        toggleTag={toggleTag}
        updateQuery={updateQuery}
      />

      {viewMode === "calendar" && (
        <BlogPostCalendar
          calendarDate={calendarDate}
          calendarDays={calendarDays}
          canGoNext={canGoNext}
          canGoPrev={canGoPrev}
          currentMonthPostCount={currentMonthPostCount}
          filteredPostsByDay={filteredPostsByDay}
          handleDayClick={handleDayClick}
          handleNextMonth={() => stepMonth(1)}
          handlePrevMonth={() => stepMonth(-1)}
          maxMonth={maxMonth}
          minMonth={minMonth}
          pickerYear={pickerYear}
          selectedDay={selectedDay}
          selectedDayPosts={selectedDayPosts}
          setCalendarDate={setCalendarDate}
          setPickerYear={setPickerYear}
          setSelectedDay={setSelectedDay}
          setShowMonthPicker={setShowMonthPicker}
          showMonthPicker={showMonthPicker}
        />
      )}

      {viewMode === "list" && (
        <BlogPostListView
          groups={groups}
          hasActiveFilters={hasActiveFilters}
          hasMore={hasMore}
          pinnedPosts={pinnedPosts}
          sentinelRef={sentinelRef}
          setDisplayCount={setDisplayCount}
        />
      )}
    </div>
  );
}
