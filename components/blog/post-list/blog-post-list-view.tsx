"use client";

import { formatDate } from "date-fns";
import { ChevronDown } from "lucide-react";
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
import { PAGE_SIZE } from "./constants";

interface BlogPostListViewProps {
  groups: { label: string; posts: BlogPost[] }[];
  pinnedPosts: BlogPost[];
  hasActiveFilters: boolean;
  hasMore: boolean;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
  setDisplayCount: React.Dispatch<React.SetStateAction<number>>;
}

// The list view: pinned posts, posts grouped by month and infinite scroll.
export function BlogPostListView({
  groups,
  pinnedPosts,
  hasActiveFilters,
  hasMore,
  sentinelRef,
  setDisplayCount,
}: BlogPostListViewProps) {
  return (
    <>
      {groups.length === 0 && (
        <p className="text-muted-foreground text-sm">No posts found.</p>
      )}

      <FadeIn delay={0.1}>
        <TooltipProvider>
          <div className="group/list space-y-6">
            {!hasActiveFilters && pinnedPosts.length > 0 && (
              <>
                <p className="mb-2 font-medium text-muted-foreground">Pinned</p>
                <div className="grid gap-1 space-y-1">
                  {pinnedPosts.map((post) => (
                    <article
                      className="group hover:!opacity-100 hit-area-y-2 relative flex flex-col gap-2 transition-opacity duration-1000 ease-out hover:duration-50 group-hover/list:opacity-30 sm:flex-row sm:items-center sm:justify-between"
                      key={post.id}
                      style={{ pointerEvents: "auto" }}
                    >
                      <div className="relative z-10 flex min-w-0 items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center">
                          <div className="flex items-center gap-1">
                            {post.tags?.map((tag) => (
                              <Tooltip key={`${post.id}-${tag}`}>
                                <TooltipTrigger asChild>
                                  <span
                                    className={cn(
                                      "inline-flex h-1.5 w-1.5 shrink-0 rounded-full",
                                      getTagColorClass(
                                        tag,
                                        post.tagColors?.[tag]
                                      )
                                    )}
                                  />
                                </TooltipTrigger>
                                <TooltipContent>
                                  <div className="flex flex-col gap-0.5">
                                    <p className="capitalize">{tag}</p>
                                    {post.postTags &&
                                      post.postTags.length > 0 && (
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
                        <BlogPostHoverCard post={post}>
                          <Link
                            className="relative z-10 min-w-0 cursor-pointer truncate text-foreground leading-relaxed"
                            href={`/blog/${post.slug}`}
                          >
                            {post.title}
                          </Link>
                        </BlogPostHoverCard>
                      </div>
                      {post.date && (
                        <time
                          className="relative z-10 hidden shrink-0 text-muted-foreground text-xs tabular-nums sm:block"
                          dateTime={post.date}
                        >
                          {formatDate(new Date(post.date), "MMM d, yyyy")}
                        </time>
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}

            {groups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 font-medium text-muted-foreground">
                  {group.label}
                </p>
                <div className="grid gap-1 space-y-1">
                  {group.posts.map((post) => (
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
                                  {post.postTags &&
                                    post.postTags.length > 0 && (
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
              </div>
            ))}
          </div>
        </TooltipProvider>
      </FadeIn>

      {/* Infinite scroll sentinel */}
      <div className="h-4" ref={sentinelRef} />
      {hasMore && (
        <div className="flex justify-center">
          <button
            className="flex items-center gap-1.5 text-muted-foreground text-xs transition-colors hover:text-foreground"
            onClick={() => setDisplayCount((c) => c + PAGE_SIZE)}
            type="button"
          >
            <ChevronDown className="h-3.5 w-3.5" />
            Load more
          </button>
        </div>
      )}
    </>
  );
}
