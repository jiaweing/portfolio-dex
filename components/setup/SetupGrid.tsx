"use client";

import { SearchIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { SetupCard } from "@/components/setup/SetupCard";
import { SlideFrame, SlidePane, TabMark } from "@/components/ui/tab-slide";
import { useTabSlide } from "@/hooks/use-tab-slide";
import type { StackItem } from "@/lib/content";
import { sectionCategories, sortSection } from "@/lib/setup";
import { replaceQueryParam } from "@/lib/url-query";
import { cn } from "@/lib/utils";

type Kind = StackItem["kind"];

const SECTIONS: { kind: Kind; title: string; blurb: string }[] = [
  {
    kind: "gear",
    title: "gear",
    blurb: "the hardware on and around my desk.",
  },
  {
    kind: "software",
    title: "software",
    blurb: "the apps and services i use.",
  },
];

interface SetupGridProps {
  items: StackItem[];
}

export function SetupGrid({ items }: SetupGridProps) {
  const [filters, setFilters] = useState<Record<Kind, string | null>>({
    gear: null,
    software: null,
  });

  const [query, setQuery] = useState("");

  const sections = useMemo(
    () =>
      SECTIONS.map((section) => {
        const sectionItems = sortSection(items, section.kind);
        return {
          ...section,
          items: sectionItems,
          categories: sectionCategories(sectionItems),
        };
      }),
    [items]
  );

  // /setup?category=Keyboard opens with that category picked, and
  // /setup?search=dji with that search typed in. Picks and typing write the
  // query back, so leaving for a card and pressing back keeps them.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const search = params.get("search");
    if (search) {
      setQuery(search);
    }
    const wanted = (params.get("category") ?? "")
      .toLowerCase()
      .split(",")
      .filter(Boolean);
    if (wanted.length === 0) {
      return;
    }
    setFilters((current) => {
      const next = { ...current };
      for (const section of sections) {
        const match = section.categories.find((category) =>
          wanted.includes(category.toLowerCase())
        );
        if (match) {
          next[section.kind] = match;
        }
      }
      return next;
    });
  }, [sections]);

  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(searchTimer.current), []);
  const typeQuery = (value: string) => {
    setQuery(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(
      () => replaceQueryParam("search", value.trim() || null),
      300
    );
  };
  const pickCategory = (kind: Kind, category: string | null) => {
    const next = { ...filters, [kind]: category };
    setFilters(next);
    const picked = SECTIONS.map((section) => next[section.kind]).filter(
      Boolean
    );
    replaceQueryParam("category", picked.join(",") || null);
  };

  const needle = query.trim().toLowerCase();
  const matches = (item: StackItem) =>
    !needle ||
    [item.name, item.brand, item.category, item.description].some((text) =>
      text?.toLowerCase().includes(needle)
    );
  const nothingFound =
    needle.length > 0 &&
    sections.every((section) => !section.items.some(matches));

  return (
    <div className="space-y-14">
      <header className="flex flex-col gap-5 pt-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <h1 className="font-semibold text-2xl text-foreground">setup</h1>
          <p className="mt-2 text-muted-foreground">
            my hardware, software, and tools. pick anything for the details.
          </p>
        </div>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search the setup</span>
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            className="h-10 w-full rounded-full bg-[var(--setup-chip)] pr-4 pl-10 text-foreground text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => typeQuery(event.target.value)}
            placeholder="search"
            type="search"
            value={query}
          />
        </label>
      </header>

      {nothingFound && (
        <p className="py-16 text-center text-muted-foreground text-sm">
          nothing here matches "{query.trim()}".
        </p>
      )}

      {sections.map((section, sectionIndex) => {
        const active = filters[section.kind];
        const visible = section.items.filter(
          (item) => (!active || item.category === active) && matches(item)
        );
        if (needle && visible.length === 0) {
          return null;
        }
        return (
          <section aria-labelledby={`setup-${section.kind}`} key={section.kind}>
            <div className="mb-5 flex flex-col gap-1">
              <h2
                className="font-semibold text-foreground text-lg"
                id={`setup-${section.kind}`}
              >
                {section.title}
                <span className="ml-2 font-normal text-muted-foreground text-sm tabular-nums">
                  {needle ? visible.length : section.items.length}
                </span>
              </h2>
              <p className="text-muted-foreground text-sm">{section.blurb}</p>
            </div>

            <FilteredItems
              active={active}
              categories={section.categories}
              isFirst={sectionIndex === 0}
              items={section.items.filter(matches)}
              onPick={(category) => pickCategory(section.kind, category)}
              title={section.title}
            />
          </section>
        );
      })}
    </div>
  );
}

/** The chip that filters nothing out */
const ALL = "all";

/** A row of chips over the items of the picked category. The list of the next
    chip slides in beside it on a phone. */
function FilteredItems({
  active,
  categories,
  isFirst,
  items,
  onPick,
  title,
}: {
  active: string | null;
  categories: string[];
  /** The section at the top of the page */
  isFirst: boolean;
  items: StackItem[];
  onPick: (category: string | null) => void;
  title: string;
}) {
  const tab = active ?? ALL;
  const tabs = [ALL, ...categories];
  const slide = useTabSlide({
    onTab: (next: string) => onPick(next === ALL ? null : next),
    tab,
  });

  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics to plain filter buttons */}
      <div
        aria-label={`${title} categories`}
        className="setup-chips relative isolate -mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
      >
        <TabMark className="rounded-full bg-foreground" slide={slide} />
        {tabs.map((each) => (
          <button
            aria-pressed={each === tab}
            className={cn(
              "shrink-0 rounded-full in-data-sliding:bg-[var(--setup-chip)]! px-3 py-1.5 text-[13px] leading-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring max-md:transition-none",
              each === tab
                ? "bg-foreground text-background"
                : "bg-[var(--setup-chip)] text-muted-foreground hover:text-foreground"
            )}
            data-tab={each}
            key={each}
            onClick={() => slide.to(each === tab ? ALL : each)}
            type="button"
          >
            {/* Over the mark, which moves over the chips */}
            <span className="relative z-10">{each.toLowerCase()}</span>
          </button>
        ))}
      </div>

      <SlideFrame
        className="max-sm:-mx-4 max-sm:px-4 max-md:scroll-mt-32 sm:max-md:-mx-6 sm:max-md:px-6"
        slide={slide}
      >
        {tabs.filter(slide.shows).map((each) => (
          <SlidePane key={each} slide={slide} tab={each}>
            <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
              {items
                .filter((item) => each === ALL || item.category === each)
                .map((item, index) => (
                  <li key={item.slug}>
                    <SetupCard item={item} priority={isFirst && index < 4} />
                  </li>
                ))}
            </ul>
          </SlidePane>
        ))}
      </SlideFrame>
    </>
  );
}
