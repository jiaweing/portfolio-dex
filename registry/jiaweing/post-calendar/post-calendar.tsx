"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type CalendarPost = {
  /** A stable key for the post */
  id: string;
  title: string;
  /** The day it went out: a "2026-05-15" style string or a Date */
  date: string | Date;
  /** Where the title links to. Leave out for plain text. */
  href?: string;
  /** Each tag becomes a small dot on the post's day */
  tags?: string[];
};

type PostCalendarLabel =
  | "previousMonth"
  | "nextMonth"
  | "previousYear"
  | "nextYear"
  | "today"
  | "post"
  | "posts";

type PostCalendarProps = Omit<ComponentProps<"div">, "children"> & {
  /** The posts to place on the calendar */
  posts: CalendarPost[];
  /** The month shown first. Defaults to the month of the newest post. */
  defaultMonth?: Date;
  /** A CSS colour for each tag's dot. Other tags get a colour from their name. */
  tagColors?: Record<string, string>;
  /** Draws one post in the list under the calendar, in place of the plain row */
  renderPost?: (post: CalendarPost) => ReactNode;
  /** Language for the month and weekday names */
  locale?: string;
  /** The first day of the week: 0 for Sunday, 1 for Monday */
  weekStartsOn?: 0 | 1;
  /** Labels for the buttons and the post count, for other languages */
  labels?: Partial<Record<PostCalendarLabel, string>>;
};

const DEFAULT_LABELS: Record<PostCalendarLabel, string> = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  today: "Today",
  post: "post",
  posts: "posts",
};

const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;
// Shown only when there are no posts and the page has not loaded yet
const FALLBACK_MONTH = 2000 * 12;
// The 7th of January 2024 was a Sunday, so it anchors the weekday names
const FIRST_SUNDAY = 7;

const DOT_COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
];

const DAY_CLASS =
  "relative flex min-h-12 flex-col items-center gap-1 rounded-md p-1.5 text-xs transition-colors";
const STEP_CLASS =
  "flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:text-muted-foreground/30 disabled:hover:bg-transparent";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toKey(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

// Days are compared as "2026-05-15" text, so a time zone can never move a
// post to the day before or after
function dayKey(date: string | Date): string | null {
  if (typeof date === "string" && ISO_DAY.test(date)) {
    return date.slice(0, 10);
  }
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return toKey(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

// Months are counted from year 0, so stepping and comparing is plain maths
function monthOf(key: string) {
  const year = Number.parseInt(key.slice(0, 4), 10);
  return year * 12 + Number.parseInt(key.slice(5, 7), 10) - 1;
}

function fromKey(key: string) {
  return new Date(
    Number.parseInt(key.slice(0, 4), 10),
    Number.parseInt(key.slice(5, 7), 10) - 1,
    Number.parseInt(key.slice(8, 10), 10)
  );
}

function tagColor(tag: string, colors?: Record<string, string>) {
  const chosen = colors?.[tag];
  if (chosen) {
    return chosen;
  }
  let hash = 0;
  for (const char of tag) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 100_003;
  }
  return DOT_COLORS[hash % DOT_COLORS.length];
}

// Up to three posts a day, two tags each. A post with no tags gets a grey dot.
function dayDots(posts: CalendarPost[], colors?: Record<string, string>) {
  const dots: { key: string; color?: string }[] = [];
  for (const post of posts.slice(0, 3)) {
    const tags = (post.tags ?? []).slice(0, 2);
    if (tags.length === 0) {
      dots.push({ key: post.id });
    }
    for (const tag of tags) {
      dots.push({ key: `${post.id}-${tag}`, color: tagColor(tag, colors) });
    }
  }
  return dots;
}

function PostRow({ post }: { post: CalendarPost }) {
  const tags = post.tags ?? [];
  const row = "flex items-baseline justify-between gap-3 py-1.5 text-sm";
  const body = (
    <>
      <span className="min-w-0 truncate font-medium">{post.title}</span>
      {tags.length > 0 ? (
        <span className="shrink-0 text-muted-foreground text-xs">
          {tags.join(", ")}
        </span>
      ) : null}
    </>
  );
  if (post.href) {
    return (
      <a
        className={cn(
          row,
          "rounded-md focus-visible:outline-2 focus-visible:outline-ring"
        )}
        href={post.href}
      >
        {body}
      </a>
    );
  }
  return <div className={row}>{body}</div>;
}

/**
 * A month calendar that marks the days with posts. Each post's tags show as
 * small coloured dots. Picking a marked day lists its posts underneath, and
 * the month title opens a month picker.
 */
function PostCalendar({
  posts,
  defaultMonth,
  tagColors,
  renderPost,
  locale = "en-US",
  weekStartsOn = 0,
  labels: labelsProp,
  className,
  ...props
}: PostCalendarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [view, setView] = useState<number | null>(
    defaultMonth
      ? defaultMonth.getFullYear() * 12 + defaultMonth.getMonth()
      : null
  );
  const [selected, setSelected] = useState<string | null>(null);
  // The year in the month picker, or null while the picker is closed
  const [pickYear, setPickYear] = useState<number | null>(null);
  // Today is only known in the browser. Reading the clock while rendering
  // would make the server and the browser disagree.
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    setToday(toKey(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const { byDay, oldest, newest } = useMemo(() => {
    const map = new Map<string, CalendarPost[]>();
    for (const post of posts) {
      const key = dayKey(post.date);
      if (key) {
        map.set(key, [...(map.get(key) ?? []), post]);
      }
    }
    const keys = [...map.keys()].sort();
    const first = keys.at(0);
    const last = keys.at(-1);
    return {
      byDay: map,
      oldest: first ? monthOf(first) : null,
      newest: last ? monthOf(last) : null,
    };
  }, [posts]);

  const formats = useMemo(
    () => ({
      title: new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }),
      month: new Intl.DateTimeFormat(locale, { month: "short" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      day: new Intl.DateTimeFormat(locale, { dateStyle: "long" }),
    }),
    [locale]
  );

  const todayMonth = today ? monthOf(today) : null;
  const shown = view ?? newest ?? todayMonth ?? FALLBACK_MONTH;
  // You can go back to the oldest post and forward to this month
  const min = Math.min(oldest ?? shown, shown);
  const max = Math.max(newest ?? shown, todayMonth ?? shown, shown);
  const year = Math.floor(shown / 12);
  const month = shown % 12;

  const lead = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Whole weeks, so the days before and after the month fill the grid
  const cells = Array.from(
    { length: Math.ceil((lead + daysInMonth) / 7) * 7 },
    (_, index) => {
      const date = new Date(year, month, 1 - lead + index);
      return {
        key: toKey(date.getFullYear(), date.getMonth(), date.getDate()),
        day: date.getDate(),
        inMonth: date.getMonth() === month,
      };
    }
  );
  let monthCount = 0;
  for (const cell of cells) {
    if (cell.inMonth) {
      monthCount += byDay.get(cell.key)?.length ?? 0;
    }
  }

  const goTo = (next: number) => {
    setView(Math.min(max, Math.max(min, next)));
    setSelected(null);
    setPickYear(null);
  };
  const canStep = (delta: number) => {
    if (pickYear === null) {
      return shown + delta >= min && shown + delta <= max;
    }
    const next = pickYear + delta;
    return next * 12 + 11 >= min && next * 12 <= max;
  };
  const step = (delta: number) => {
    if (pickYear === null) {
      goTo(shown + delta);
    } else {
      setPickYear(pickYear + delta);
    }
  };

  const selectedPosts = selected ? (byDay.get(selected) ?? []) : [];
  const showToday =
    pickYear === null &&
    todayMonth !== null &&
    todayMonth !== shown &&
    todayMonth >= min;

  return (
    <div
      className={cn("flex w-full flex-col gap-3 text-foreground", className)}
      data-slot="post-calendar"
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          aria-label={
            pickYear === null ? labels.previousMonth : labels.previousYear
          }
          className={STEP_CLASS}
          disabled={!canStep(-1)}
          onClick={() => step(-1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        <div className="flex min-w-0 flex-col items-center gap-0.5">
          <button
            aria-expanded={pickYear !== null}
            className="rounded-md px-2 py-0.5 font-medium text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            onClick={() => setPickYear(pickYear === null ? year : null)}
            type="button"
          >
            <span aria-live="polite">
              {pickYear ?? formats.title.format(new Date(year, month, 1))}
            </span>
          </button>
          {pickYear === null ? (
            <div className="flex items-center gap-2 text-muted-foreground text-xs">
              <span className="tabular-nums">
                {monthCount} {monthCount === 1 ? labels.post : labels.posts}
              </span>
              {showToday ? (
                <button
                  className="rounded-sm underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                  onClick={() => goTo(todayMonth ?? shown)}
                  type="button"
                >
                  {labels.today}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
        <button
          aria-label={pickYear === null ? labels.nextMonth : labels.nextYear}
          className={STEP_CLASS}
          disabled={!canStep(1)}
          onClick={() => step(1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>

      {pickYear === null ? (
        <>
          <div className="grid grid-cols-7 text-center">
            {Array.from({ length: 7 }, (_, index) =>
              formats.weekday.format(
                new Date(2024, 0, FIRST_SUNDAY + weekStartsOn + index)
              )
            ).map((name) => (
              <div
                className="py-1 font-medium text-muted-foreground text-xs"
                key={name}
              >
                {name}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell) => {
              const dayPosts = cell.inMonth ? (byDay.get(cell.key) ?? []) : [];
              const number = (
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full font-medium tabular-nums",
                    cell.inMonth &&
                      cell.key === today &&
                      "bg-foreground text-background"
                  )}
                >
                  {cell.day}
                </span>
              );
              if (dayPosts.length === 0) {
                return (
                  <div
                    className={cn(
                      DAY_CLASS,
                      !cell.inMonth && "text-muted-foreground/40"
                    )}
                    key={cell.key}
                  >
                    {number}
                  </div>
                );
              }
              const count = `${dayPosts.length} ${dayPosts.length === 1 ? labels.post : labels.posts}`;
              return (
                <button
                  aria-label={`${formats.day.format(fromKey(cell.key))}, ${count}`}
                  aria-pressed={selected === cell.key}
                  className={cn(
                    DAY_CLASS,
                    "cursor-pointer hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
                    selected === cell.key && "bg-muted"
                  )}
                  key={cell.key}
                  onClick={() =>
                    setSelected(selected === cell.key ? null : cell.key)
                  }
                  type="button"
                >
                  {number}
                  <span className="flex items-center gap-0.5">
                    {dayDots(dayPosts, tagColors).map((dot) => (
                      <span
                        className={cn(
                          "size-1 rounded-full",
                          dot.color ? "bg-(--dot)" : "bg-muted-foreground/50"
                        )}
                        key={dot.key}
                        style={{ "--dot": dot.color } as CSSProperties}
                      />
                    ))}
                    {dayPosts.length > 3 ? (
                      <span className="text-[0.6rem] text-muted-foreground tabular-nums leading-none">
                        +{dayPosts.length - 3}
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 12 }, (_, index) => index).map((index) => {
            const target = pickYear * 12 + index;
            return (
              <button
                className={cn(
                  "rounded-md px-2 py-2 font-medium text-xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:text-muted-foreground/30 disabled:hover:bg-transparent",
                  target === shown &&
                    "bg-foreground text-background hover:bg-foreground"
                )}
                disabled={target < min || target > max}
                key={index}
                onClick={() => goTo(target)}
                type="button"
              >
                {formats.month.format(new Date(pickYear, index, 1))}
              </button>
            );
          })}
        </div>
      )}

      <div aria-live="polite">
        {selected && selectedPosts.length > 0 ? (
          <div className="pt-1">
            <p className="mb-1 font-medium text-muted-foreground text-xs">
              {formats.day.format(fromKey(selected))}
            </p>
            <ul className="group/list m-0 list-none p-0">
              {selectedPosts.map((post) => (
                <li
                  className="transition-opacity duration-1000 ease-out hover:opacity-100! hover:duration-50 group-hover/list:opacity-30 motion-reduce:transition-none"
                  key={post.id}
                >
                  {renderPost ? renderPost(post) : <PostRow post={post} />}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export { type CalendarPost, PostCalendar, type PostCalendarProps };
