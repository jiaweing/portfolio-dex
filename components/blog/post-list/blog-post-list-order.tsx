"use client";

import { ArrowDownUp, CalendarRange } from "lucide-react";
import { Fragment } from "react";
import { FadeIn } from "@/components/ui/fade-in";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type PeriodYear,
  periodLabel,
  SORT_OPTIONS,
  type SortOrder,
} from "@/lib/blog-list-order";

const ANY_TIME = "all";

const TRIGGER =
  "h-8 gap-1.5 rounded-[10px] border-0 bg-muted px-3 text-xs shadow-none";

function Count({ value }: { value: number }) {
  return (
    <span className="ml-auto pl-3 text-muted-foreground/60 tabular-nums">
      {value}
    </span>
  );
}

interface BlogPostListOrderProps {
  sort: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  /** "Most viewed" needs the Plausible counts; it is left out without them */
  viewsAvailable: boolean;
  period: string | null;
  periods: PeriodYear[];
  onPeriodChange: (period: string | null) => void;
  shownCount: number;
}

// The post count, the sort order and the date filter, under the search box.
export function BlogPostListOrder({
  sort,
  onSortChange,
  viewsAvailable,
  period,
  periods,
  onPeriodChange,
  shownCount,
}: BlogPostListOrderProps) {
  const sorts = SORT_OPTIONS.filter(
    (option) => viewsAvailable || option.value !== "views"
  );
  const sortLabel = (value: string) =>
    SORT_OPTIONS.find((option) => option.value === value)?.label ?? value;

  return (
    <FadeIn delay={0.08}>
      <div className="flex items-center gap-2">
        <p className="mr-auto text-muted-foreground text-xs tabular-nums">
          {shownCount.toLocaleString("en-US")}{" "}
          {shownCount === 1 ? "post" : "posts"}
        </p>

        <Select
          onValueChange={(value) => {
            if (value) {
              onSortChange(value as SortOrder);
            }
          }}
          value={sort}
        >
          <SelectTrigger aria-label="Sort posts" className={TRIGGER} size="sm">
            <ArrowDownUp aria-hidden="true" className="size-3.5" />
            <SelectValue>{(value: string) => sortLabel(value)}</SelectValue>
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false}>
            {sorts.map((option) => (
              <SelectItem
                className="text-xs"
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          onValueChange={(value) =>
            onPeriodChange(!value || value === ANY_TIME ? null : value)
          }
          value={period ?? ANY_TIME}
        >
          <SelectTrigger
            aria-label="Filter by date"
            className={TRIGGER}
            size="sm"
          >
            <CalendarRange aria-hidden="true" className="size-3.5" />
            <SelectValue>
              {(value: string) =>
                value === ANY_TIME ? "Any time" : periodLabel(value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent
            align="end"
            alignItemWithTrigger={false}
            className="max-h-80 w-auto min-w-48"
          >
            <SelectItem className="text-xs" value={ANY_TIME}>
              Any time
            </SelectItem>
            {periods.map((year) => (
              <Fragment key={year.value}>
                <SelectSeparator />
                <SelectItem className="text-xs" value={year.value}>
                  All of {year.value}
                  <Count value={year.count} />
                </SelectItem>
                {year.months.map((month) => (
                  <SelectItem
                    className="pl-5 text-xs"
                    key={month.value}
                    value={month.value}
                  >
                    {month.label}
                    <Count value={month.count} />
                  </SelectItem>
                ))}
              </Fragment>
            ))}
          </SelectContent>
        </Select>
      </div>
    </FadeIn>
  );
}
