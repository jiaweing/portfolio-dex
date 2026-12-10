"use client";

import { useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { shortCount } from "@/lib/site-stats-format";
import { cn } from "@/lib/utils";

/* A post's view count from Plausible, read through /api/blog/views so the
   key stays on the server. Every count on a page shares one request. A
   skeleton holds the place while it loads; when the counts cannot be read,
   or a post has none, nothing shows. */

const FIFTEEN_MINUTES = 900_000;

async function fetchBlogViews(): Promise<Record<string, number>> {
  const res = await fetch("/api/blog/views");
  if (!res.ok) {
    throw new Error(`Blog views answered ${res.status}`);
  }
  const data = (await res.json()) as { views?: Record<string, number> };
  if (!data.views) {
    throw new Error("Blog views sent no counts");
  }
  return data.views;
}

/** Views per post slug. One shared request for every count and the list's
    "Most viewed" sort */
export function useBlogViews() {
  return useQuery({
    queryKey: ["blog-views"],
    queryFn: fetchBlogViews,
    staleTime: FIFTEEN_MINUTES,
    retry: 1,
  });
}

export function PostViews({
  slug,
  compact = false,
  className,
}: {
  slug: string;
  /** "1.9k" for the blog list; the post page spells out "1,925 views" */
  compact?: boolean;
  className?: string;
}) {
  const { data, isPending } = useBlogViews();

  if (isPending) {
    return (
      <Skeleton
        aria-hidden
        className={cn("rounded-sm", compact ? "h-3 w-8" : "h-3.5 w-16")}
      />
    );
  }
  const views = data?.[slug];
  if (!views) {
    return null;
  }
  const label = `${views.toLocaleString("en-US")} ${views === 1 ? "view" : "views"}`;
  return (
    <span
      className={cn("inline-flex items-center gap-1 tabular-nums", className)}
      title={label}
    >
      <Eye aria-hidden="true" className="size-3" />
      {compact ? (
        <>
          <span aria-hidden="true">{shortCount(views)}</span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </span>
  );
}
