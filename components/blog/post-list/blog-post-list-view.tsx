"use client";

import { ChevronDown } from "lucide-react";
import type * as React from "react";
import { FadeIn } from "@/components/ui/fade-in";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { BlogPost } from "@/lib/content";
import { PAGE_SIZE } from "./constants";
import { PostRow } from "./post-row";

interface BlogPostListViewProps {
  /** Month groups, or one group with no label for a flat list */
  groups: { label?: string; posts: BlogPost[] }[];
  /** Rows show the full date instead of month headings */
  flat: boolean;
  pinnedPosts: BlogPost[];
  showPinned: boolean;
  hasMore: boolean;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
  setDisplayCount: React.Dispatch<React.SetStateAction<number>>;
}

// The list view: pinned posts, posts grouped by month (or one flat list for
// sorts that are not by date) and infinite scroll.
export function BlogPostListView({
  groups,
  flat,
  pinnedPosts,
  showPinned,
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
            {showPinned && pinnedPosts.length > 0 && (
              <>
                <p className="mb-2 font-medium text-muted-foreground">Pinned</p>
                <div className="grid grid-cols-1 gap-1 space-y-1">
                  {pinnedPosts.map((post) => (
                    <PostRow flat key={post.id} post={post} />
                  ))}
                </div>
              </>
            )}

            {groups.map((group) => (
              <div key={group.label ?? "all"}>
                {group.label && (
                  <p className="mb-2 font-medium text-muted-foreground">
                    {group.label}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-1 space-y-1">
                  {group.posts.map((post) => (
                    <PostRow flat={flat} key={post.id} post={post} />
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
