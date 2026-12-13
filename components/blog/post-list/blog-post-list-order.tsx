"use client";

import { ArrowDownUp, CalendarRange, ChevronDownIcon } from "lucide-react";
import { Fragment } from "react";
import {
  DropDrawer,
  DropDrawerContent,
  DropDrawerRadioGroup,
  DropDrawerRadioItem,
  DropDrawerSeparator,
  DropDrawerTrigger,
  pickTriggerClass,
} from "@/components/ui/dropdrawer";
import { FadeIn } from "@/components/ui/fade-in";
import {
  type PeriodYear,
  periodLabel,
  SORT_OPTIONS,
  type SortOrder,
} from "@/lib/blog-list-order";
import { cn } from "@/lib/utils";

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

        <DropDrawer>
          <DropDrawerTrigger
            aria-label="Sort posts"
            className={cn(pickTriggerClass, TRIGGER)}
          >
            <ArrowDownUp aria-hidden="true" className="size-3.5" />
            {sortLabel(sort)}
            <ChevronDownIcon
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
          </DropDrawerTrigger>
          <DropDrawerContent
            align="end"
            className="w-auto min-w-36"
            title="Sort posts"
          >
            <DropDrawerRadioGroup
              onValueChange={(value) => onSortChange(value as SortOrder)}
              value={sort}
            >
              {sorts.map((option) => (
                <DropDrawerRadioItem
                  className="text-xs"
                  closeOnClick
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </DropDrawerRadioItem>
              ))}
            </DropDrawerRadioGroup>
          </DropDrawerContent>
        </DropDrawer>

        <DropDrawer>
          <DropDrawerTrigger
            aria-label="Filter by date"
            className={cn(pickTriggerClass, TRIGGER)}
          >
            <CalendarRange aria-hidden="true" className="size-3.5" />
            {period ? periodLabel(period) : "Any time"}
            <ChevronDownIcon
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
          </DropDrawerTrigger>
          <DropDrawerContent
            align="end"
            className="max-h-80 w-auto min-w-48"
            title="Filter by date"
          >
            <DropDrawerRadioGroup
              onValueChange={(value) =>
                onPeriodChange(value === ANY_TIME ? null : (value as string))
              }
              value={period ?? ANY_TIME}
            >
              <DropDrawerRadioItem
                className="text-xs"
                closeOnClick
                value={ANY_TIME}
              >
                Any time
              </DropDrawerRadioItem>
              {periods.map((year) => (
                <Fragment key={year.value}>
                  <DropDrawerSeparator />
                  <DropDrawerRadioItem
                    className="text-xs"
                    closeOnClick
                    value={year.value}
                  >
                    All of {year.value}
                    <Count value={year.count} />
                  </DropDrawerRadioItem>
                  {year.months.map((month) => (
                    <DropDrawerRadioItem
                      className="pl-5 text-xs"
                      closeOnClick
                      key={month.value}
                      value={month.value}
                    >
                      {month.label}
                      <Count value={month.count} />
                    </DropDrawerRadioItem>
                  ))}
                </Fragment>
              ))}
            </DropDrawerRadioGroup>
          </DropDrawerContent>
        </DropDrawer>
      </div>
    </FadeIn>
  );
}
