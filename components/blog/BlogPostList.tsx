"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDate, isSameDay, startOfMonth } from "date-fns";
import { CalendarDays, List } from "lucide-react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { BlogPostCalendar } from "@/components/blog/post-list/blog-post-calendar";
import { BlogPostListFilters } from "@/components/blog/post-list/blog-post-list-filters";
import { BlogPostListOrder } from "@/components/blog/post-list/blog-post-list-order";
import { BlogPostListView } from "@/components/blog/post-list/blog-post-list-view";
import { PAGE_SIZE } from "@/components/blog/post-list/constants";
import {
  inCategories,
  inPostTags,
} from "@/components/blog/post-list/post-filters";
import { groupByMonth } from "@/components/blog/post-list/post-months";
import { useBlogCalendarData } from "@/components/blog/post-list/use-blog-calendar-data";
import { useBlogTagStats } from "@/components/blog/post-list/use-blog-tag-stats";
import { useBlogViews } from "@/components/blog/post-views";
import { RssFeedLink } from "@/components/blog/rss-feed-link";
import { ScrollProgress } from "@/components/core/scroll-progress";
import { SeasonalEmoji } from "@/components/SeasonalEmoji";
import { FadeIn } from "@/components/ui/fade-in";
import { SlideFrame, SlidePane, TabMark } from "@/components/ui/tab-slide";
import { Toggle } from "@/components/ui/toggle";
import { useTabSlide } from "@/hooks/use-tab-slide";
import {
  DEFAULT_SORT,
  inPeriod,
  parsePeriod,
  parseSort,
  periodsOf,
  sortPosts,
  sortsByDate,
} from "@/lib/blog-list-order";
import type { BlogPost } from "@/lib/content";
import {
  replaceQueryParam,
  toggleListParam,
  UrlQuerySync,
  useListParam,
  useSearchParamInput,
  useUrlQuery,
} from "@/lib/url-query";

type ViewMode = "list" | "calendar";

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

  const viewMode: ViewMode =
    searchParams.get("view") === "calendar" ? "calendar" : "list";
  const slide = useTabSlide<ViewMode>({
    onTab: (mode) =>
      replaceQueryParam("view", mode === "calendar" ? mode : null),
    tab: viewMode,
  });
  const listShown = slide.shows("list");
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
      if (!res.ok) {
        throw new Error("Failed to fetch posts");
      }
      return res.json();
    },
    initialData: { posts: allPosts, generatedAt: ssrGeneratedAt },
    initialDataUpdatedAt: ssrGeneratedAt,
    staleTime: 1_800_000,
  });

  const posts = data.posts;

  const { data: views, isError: viewsFailed } = useBlogViews();
  // A "views" link opened while Plausible is down reads as newest first
  const urlSort = parseSort(searchParams.get("sort"));
  const sort = urlSort === "views" && viewsFailed ? DEFAULT_SORT : urlSort;
  const period = parsePeriod(searchParams.get("date"));
  const periods = useMemo(() => periodsOf(posts), [posts]);

  const setSort = (next: string) =>
    updateQuery((params) => {
      if (next === DEFAULT_SORT) {
        params.delete("sort");
      } else {
        params.set("sort", next);
      }
    });

  const setPeriod = (next: string | null) =>
    updateQuery((params) => {
      if (next) {
        params.set("date", next);
      } else {
        params.delete("date");
      }
    });

  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new search, tag, sort or date starts the list back at one page
  useEffect(() => {
    setDisplayCount(PAGE_SIZE);
  }, [
    search,
    selectedTags.join(","),
    selectedPostTags.join(","),
    sort,
    period,
  ]);

  const { allTags, allPostTags, tagColors, tagCounts, postTagCounts } =
    useBlogTagStats(posts, selectedTags, selectedPostTags);

  const [tagsExpanded, setTagsExpanded] = useState(
    () => selectedPostTags.length > 0
  );
  // The query is applied just after the page loads, so a link that arrives
  // with tags picked opens the tag list then
  const hasPostTags = selectedPostTags.length > 0;
  useEffect(() => {
    if (hasPostTags) {
      setTagsExpanded(true);
    }
  }, [hasPostTags]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedTags.length > 0 ||
    selectedPostTags.length > 0 ||
    period !== null;

  const filteredPosts = useMemo(() => {
    const matching = posts.filter((post) => {
      const matchesSearch =
        search.length === 0 ||
        post.title.toLowerCase().includes(search) ||
        post.description.toLowerCase().includes(search) ||
        post.tags?.some((t) => t.toLowerCase().includes(search));
      const matchesTags = inCategories(post, selectedTags);
      const matchesPostTags = inPostTags(post, selectedPostTags);
      return (
        matchesSearch &&
        matchesTags &&
        matchesPostTags &&
        inPeriod(post, period)
      );
    });
    return sortPosts(matching, sort, views);
  }, [posts, search, selectedTags, selectedPostTags, period, sort, views]);

  const visiblePosts = filteredPosts.slice(0, displayCount);
  const hasMore = displayCount < filteredPosts.length;

  const byDate = sortsByDate(sort);
  // Pinned posts lead only the default list; a filter or another order shows
  // exactly what was asked for
  const showPinned = !hasActiveFilters && sort === DEFAULT_SORT;

  const { pinnedPosts, groups } = useMemo(() => {
    const pinned: BlogPost[] = [];
    if (showPinned) {
      for (const post of posts) {
        if (post.pinned) {
          pinned.push(post);
        }
      }
    }

    const flatGroups = visiblePosts.length > 0 ? [{ posts: visiblePosts }] : [];
    return {
      pinnedPosts: pinned,
      groups: byDate ? groupByMonth(visiblePosts) : flatGroups,
    };
  }, [visiblePosts, posts, showPinned, byDate]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the list brings a new sentinel each time it is shown
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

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
  }, [hasMore, listShown]);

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
    if (!postsByDay.has(key)) {
      return;
    }
    setSelectedDay((prev) => (prev && isSameDay(prev, day) ? null : day));
  };

  const canGoPrev = calendarDate > minMonth;
  const canGoNext = calendarDate < maxMonth;

  return (
    <div className="space-y-6 pt-3 pb-10 text-sm leading-relaxed">
      <Suspense>
        <UrlQuerySync />
      </Suspense>
      <ScrollProgress className="fixed top-0 left-0 z-50 w-full bg-[#0090FF]" />
      <FadeIn delay={0}>
        <div className="mb-4 flex items-center gap-2">
          <h3 className="flex items-center gap-1.5 font-semibold">
            writing
            <SeasonalEmoji size={16} />
          </h3>
          <RssFeedLink />
          <div className="relative ml-auto flex shrink-0 items-center">
            <TabMark
              className="rounded-3xl bg-muted dark:bg-foreground/20"
              slide={slide}
            />
            {VIEW_MODES.map(({ mode, label, icon }) => (
              <Toggle
                aria-label={label}
                className="relative in-data-sliding:bg-transparent! max-md:transition-none dark:aria-pressed:bg-foreground/20"
                data-tab={mode}
                key={mode}
                onPressedChange={() => slide.to(mode)}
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

      {/* The search box stands between the two buttons and this, so they all
          stay on the screen after a change */}
      <SlideFrame
        className="max-md:-mx-6 max-md:scroll-mt-96 max-md:px-6"
        slide={slide}
      >
        {listShown && (
          <SlidePane className="space-y-6" slide={slide} tab="list">
            <BlogPostListOrder
              onPeriodChange={setPeriod}
              onSortChange={setSort}
              period={period}
              periods={periods}
              shownCount={filteredPosts.length}
              sort={sort}
              viewsAvailable={!viewsFailed}
            />
            <BlogPostListView
              flat={!byDate}
              groups={groups}
              hasMore={hasMore}
              pinnedPosts={pinnedPosts}
              sentinelRef={sentinelRef}
              setDisplayCount={setDisplayCount}
              showPinned={showPinned}
            />
          </SlidePane>
        )}

        {slide.shows("calendar") && (
          <SlidePane slide={slide} tab="calendar">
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
          </SlidePane>
        )}
      </SlideFrame>
    </div>
  );
}
