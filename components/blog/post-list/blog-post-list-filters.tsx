"use client";

import { ChevronDown } from "lucide-react";
import type { useRouter, useSearchParams } from "next/navigation";
import type * as React from "react";
import { SeasonalCardAccent } from "@/components/SeasonalCardAccent";
import { FadeIn } from "@/components/ui/fade-in";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { getTagColorClass } from "@/lib/tag-colors";
import { cn } from "@/lib/utils";

interface BlogPostListFiltersProps {
  allTags: string[];
  allPostTags: string[];
  tagColors: Record<string, string>;
  tagCounts: Record<string, number>;
  postTagCounts: Record<string, number>;
  selectedTags: string[];
  selectedPostTags: string[];
  toggleTag: (tag: string) => void;
  togglePostTag: (tag: string) => void;
  hasActiveFilters: boolean;
  tagsExpanded: boolean;
  setTagsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  inputValue: string;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  searchParams: ReturnType<typeof useSearchParams>;
  router: ReturnType<typeof useRouter>;
  pathname: string;
}

// Category and tag filter toggles plus the search input.
export function BlogPostListFilters({
  allTags,
  allPostTags,
  tagColors,
  tagCounts,
  postTagCounts,
  selectedTags,
  selectedPostTags,
  toggleTag,
  togglePostTag,
  hasActiveFilters,
  tagsExpanded,
  setTagsExpanded,
  inputValue,
  setInputValue,
  searchParams,
  router,
  pathname,
}: BlogPostListFiltersProps) {
  return (
    <div className="space-y-3">
      <FadeIn delay={0}>
        <div className="relative z-0 mx-2 -mb-4 overflow-hidden rounded-xl rounded-b-none bg-muted/50">
          <SeasonalCardAccent />
          <div className="flex flex-wrap items-center justify-center px-1 py-2">
            {allTags
              .filter(
                (tag) => (tagCounts[tag] ?? 0) > 0 || selectedTags.includes(tag)
              )
              .sort((a, b) => (tagCounts[b] ?? 0) - (tagCounts[a] ?? 0))
              .map((tag) => (
                <Toggle
                  aria-label={`Filter by ${tag}`}
                  className="h-7 gap-1.5 border-0 px-2 text-foreground text-xs shadow-none hover:text-current"
                  key={tag}
                  onPressedChange={() => toggleTag(tag)}
                  pressed={selectedTags.includes(tag)}
                  size="sm"
                  variant="default"
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      getTagColorClass(tag, tagColors[tag])
                    )}
                  />
                  <span className="capitalize">{tag}</span>
                  {(tagCounts[tag] ?? 0) > 0 && (
                    <span className="text-muted-foreground/40">
                      {tagCounts[tag]}
                    </span>
                  )}
                </Toggle>
              ))}
            {hasActiveFilters && (
              <button
                aria-label="Clear all filters"
                className="flex h-7 items-center rounded px-2 text-muted-foreground/50 text-xs transition-colors hover:text-muted-foreground"
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  params.delete("search");
                  params.delete("category");
                  params.delete("tags");
                  setInputValue("");
                  const query = params.toString();
                  router.replace(query ? `${pathname}?${query}` : pathname, {
                    scroll: false,
                  });
                }}
                type="button"
              >
                ×
              </button>
            )}
            {allPostTags.length > 0 && (
              <button
                aria-label={tagsExpanded ? "Collapse tags" : "Expand tags"}
                className="flex h-7 items-center gap-0.5 rounded px-2 text-muted-foreground/50 text-xs transition-colors hover:text-muted-foreground"
                onClick={() => setTagsExpanded((v) => !v)}
                type="button"
              >
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform",
                    tagsExpanded && "rotate-180"
                  )}
                />
              </button>
            )}
          </div>

          {allPostTags.length > 0 && tagsExpanded && (
            <div className="flex flex-wrap justify-center border-muted-foreground/10 border-t px-1 py-2">
              {allPostTags
                .filter(
                  (tag) =>
                    (postTagCounts[tag] ?? 0) > 0 ||
                    selectedPostTags.includes(tag)
                )
                .sort(
                  (a, b) => (postTagCounts[b] ?? 0) - (postTagCounts[a] ?? 0)
                )
                .map((tag) => (
                  <Toggle
                    aria-label={`Filter by tag ${tag}`}
                    className="h-7 gap-1.5 border-0 px-2 text-foreground text-xs shadow-none hover:text-current"
                    key={tag}
                    onPressedChange={() => togglePostTag(tag)}
                    pressed={selectedPostTags.includes(tag)}
                    size="sm"
                    variant="default"
                  >
                    <span className="capitalize">{tag}</span>
                    {(postTagCounts[tag] ?? 0) > 0 && (
                      <span className="text-muted-foreground/40">
                        {postTagCounts[tag]}
                      </span>
                    )}
                  </Toggle>
                ))}
            </div>
          )}
        </div>
      </FadeIn>
      <FadeIn delay={0.05}>
        <Input
          className="!bg-muted relative z-10 h-12 border-0 shadow-none"
          onChange={(event) => setInputValue(event.target.value)}
          placeholder="Search"
          value={inputValue}
        />
      </FadeIn>
    </div>
  );
}
