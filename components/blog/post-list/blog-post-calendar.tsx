"use client";

import {
  formatDate,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type * as React from "react";
import { BlogPostHoverCard } from "@/components/blog/BlogPostHoverCard";
import { FadeIn } from "@/components/ui/fade-in";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { BlogPost } from "@/lib/content";
import { getTagColorClass } from "@/lib/tag-colors";
import { cn } from "@/lib/utils";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface BlogPostCalendarProps {
  calendarDate: Date;
  setCalendarDate: React.Dispatch<React.SetStateAction<Date>>;
  selectedDay: Date | null;
  setSelectedDay: React.Dispatch<React.SetStateAction<Date | null>>;
  showMonthPicker: boolean;
  setShowMonthPicker: React.Dispatch<React.SetStateAction<boolean>>;
  pickerYear: number;
  setPickerYear: React.Dispatch<React.SetStateAction<number>>;
  minMonth: Date;
  maxMonth: Date;
  canGoPrev: boolean;
  canGoNext: boolean;
  handlePrevMonth: () => void;
  handleNextMonth: () => void;
  handleDayClick: (day: Date) => void;
  currentMonthPostCount: number;
  calendarDays: Date[];
  filteredPostsByDay: Map<string, BlogPost[]>;
  selectedDayPosts: BlogPost[];
}

// The month calendar view with the posts of the selected day.
export function BlogPostCalendar({
  calendarDate,
  setCalendarDate,
  selectedDay,
  setSelectedDay,
  showMonthPicker,
  setShowMonthPicker,
  pickerYear,
  setPickerYear,
  minMonth,
  maxMonth,
  canGoPrev,
  canGoNext,
  handlePrevMonth,
  handleNextMonth,
  handleDayClick,
  currentMonthPostCount,
  calendarDays,
  filteredPostsByDay,
  selectedDayPosts,
}: BlogPostCalendarProps) {
  return (
    <FadeIn delay={0.1}>
      <div className="space-y-4">
        {/* Calendar header */}
        <div className="flex items-center justify-between">
          <button
            aria-label="Previous month"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
              showMonthPicker
                ? pickerYear > minMonth.getFullYear()
                  ? "text-muted-foreground hover:bg-muted hover:text-foreground"
                  : "cursor-default text-muted-foreground/30"
                : canGoPrev
                  ? "text-muted-foreground hover:bg-muted hover:text-foreground"
                  : "cursor-default text-muted-foreground/30"
            )}
            disabled={
              showMonthPicker
                ? pickerYear <= minMonth.getFullYear()
                : !canGoPrev
            }
            onClick={() => {
              if (showMonthPicker) {
                setPickerYear((y) => y - 1);
              } else {
                handlePrevMonth();
              }
            }}
            type="button"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex flex-col items-center gap-0.5">
            <button
              className="font-medium text-sm transition-colors hover:text-muted-foreground"
              onClick={() => {
                setPickerYear(calendarDate.getFullYear());
                setShowMonthPicker((v) => !v);
              }}
              type="button"
            >
              {showMonthPicker
                ? pickerYear
                : formatDate(calendarDate, "MMMM yyyy")}
            </button>
            {!showMonthPicker && (
              <div className="flex items-center gap-2">
                {currentMonthPostCount > 0 && (
                  <span className="text-muted-foreground text-xs">
                    {currentMonthPostCount}{" "}
                    {currentMonthPostCount === 1 ? "post" : "posts"}
                  </span>
                )}
                {!isSameMonth(calendarDate, new Date()) && (
                  <button
                    className="text-muted-foreground text-xs underline-offset-2 transition-colors hover:text-foreground hover:underline"
                    onClick={() => {
                      setCalendarDate(startOfMonth(new Date()));
                      setSelectedDay(null);
                    }}
                    type="button"
                  >
                    today
                  </button>
                )}
              </div>
            )}
          </div>
          <button
            aria-label="Next month"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
              showMonthPicker
                ? pickerYear < maxMonth.getFullYear()
                  ? "text-muted-foreground hover:bg-muted hover:text-foreground"
                  : "cursor-default text-muted-foreground/30"
                : canGoNext
                  ? "text-muted-foreground hover:bg-muted hover:text-foreground"
                  : "cursor-default text-muted-foreground/30"
            )}
            disabled={
              showMonthPicker
                ? pickerYear >= maxMonth.getFullYear()
                : !canGoNext
            }
            onClick={() => {
              if (showMonthPicker) {
                setPickerYear((y) => y + 1);
              } else {
                handleNextMonth();
              }
            }}
            type="button"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Month picker grid */}
        {showMonthPicker && (
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 12 }, (_, i) => {
              const monthDate = new Date(pickerYear, i, 1);
              const isDisabled = monthDate < minMonth || monthDate > maxMonth;
              const isActive = isSameMonth(monthDate, calendarDate);
              return (
                <button
                  className={cn(
                    "rounded-md px-2 py-2 font-medium text-xs transition-colors",
                    isDisabled
                      ? "cursor-default text-muted-foreground/30"
                      : isActive
                        ? "bg-foreground text-background"
                        : "hover:bg-muted"
                  )}
                  disabled={isDisabled}
                  key={i}
                  onClick={() => {
                    setCalendarDate(startOfMonth(monthDate));
                    setSelectedDay(null);
                    setShowMonthPicker(false);
                  }}
                  type="button"
                >
                  {formatDate(monthDate, "MMM")}
                </button>
              );
            })}
          </div>
        )}

        {/* Day-of-week headers */}
        <div className="grid grid-cols-7 text-center">
          {DAY_LABELS.map((label) => (
            <div
              className="py-1 font-medium text-muted-foreground text-xs"
              key={label}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day) => {
            const key = formatDate(day, "yyyy-MM-dd");
            const dayPosts = filteredPostsByDay.get(key) ?? [];
            const hasPosts = dayPosts.length > 0;
            const isCurrentMonth = isSameMonth(day, calendarDate);
            const isSelected = selectedDay
              ? isSameDay(day, selectedDay)
              : false;
            const isTodayDate = isToday(day);

            return (
              <button
                className={cn(
                  "relative flex min-h-[3rem] flex-col items-center gap-1 rounded-md p-1.5 text-xs transition-colors",
                  isCurrentMonth
                    ? "text-foreground"
                    : "text-muted-foreground/40",
                  hasPosts && isCurrentMonth
                    ? "cursor-pointer hover:bg-muted"
                    : "cursor-default",
                  isSelected ? "bg-muted" : "bg-transparent"
                )}
                disabled={!(hasPosts && isCurrentMonth)}
                key={key}
                onClick={() => handleDayClick(day)}
                type="button"
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full font-medium tabular-nums",
                    isTodayDate && "bg-foreground text-background"
                  )}
                >
                  {formatDate(day, "d")}
                </span>
                {hasPosts && isCurrentMonth && (
                  <div className="flex flex-col items-center gap-0.5">
                    <div className="flex flex-wrap justify-center gap-0.5">
                      {dayPosts
                        .slice(0, 3)
                        .flatMap((post) =>
                          (post.tags ?? [])
                            .slice(0, 2)
                            .map((tag) => (
                              <span
                                className={cn(
                                  "h-1 w-1 rounded-full",
                                  getTagColorClass(tag, post.tagColors?.[tag])
                                )}
                                key={`${post.id}-${tag}`}
                              />
                            ))
                        )}
                    </div>
                    <span
                      className="text-muted-foreground tabular-nums"
                      style={{ fontSize: "0.6rem" }}
                    >
                      {dayPosts.length}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Expanded day posts */}
        {selectedDay && selectedDayPosts.length > 0 && (
          <div>
            <p className="mb-2 font-medium text-muted-foreground">
              {formatDate(selectedDay, "MMMM d, yyyy")}
            </p>
            <TooltipProvider>
              <div className="group/list grid gap-1 space-y-1">
                {selectedDayPosts.map((post) => (
                  <article
                    className="group hover:!opacity-100 hit-area-y-2 relative flex flex-col gap-2 transition-opacity duration-1000 ease-out hover:duration-50 group-hover/list:opacity-30 sm:flex-row sm:items-center sm:justify-between"
                    key={post.id}
                    style={{ pointerEvents: "auto" }}
                  >
                    <div className="relative z-10 flex min-w-0 items-center gap-2">
                      {post.date && (
                        <time
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded border font-medium text-xs tabular-nums"
                          dateTime={post.date}
                        >
                          {formatDate(new Date(post.date), "d")}
                        </time>
                      )}
                      <BlogPostHoverCard post={post}>
                        <Link
                          className="relative z-10 min-w-0 cursor-pointer truncate text-foreground leading-relaxed"
                          href={`/blog/${post.slug}`}
                        >
                          {post.title}
                        </Link>
                      </BlogPostHoverCard>
                      <div className="flex items-center gap-1">
                        {post.tags?.map((tag) => (
                          <Tooltip key={`${post.id}-${tag}`}>
                            <TooltipTrigger asChild>
                              <span
                                className={cn(
                                  "inline-flex h-1.5 w-1.5 shrink-0 rounded-full",
                                  getTagColorClass(tag, post.tagColors?.[tag])
                                )}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="flex flex-col gap-0.5">
                                <p className="capitalize">{tag}</p>
                                {post.postTags && post.postTags.length > 0 && (
                                  <p className="text-muted-foreground/70">
                                    {post.postTags.join(", ")}
                                  </p>
                                )}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </TooltipProvider>
          </div>
        )}
      </div>
    </FadeIn>
  );
}
