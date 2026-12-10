"use client";

import { formatDate } from "date-fns";
import Link from "next/link";
import { BlogPostHoverCard } from "@/components/blog/BlogPostHoverCard";
import { PostDayBadge } from "@/components/blog/post-day-badge";
import { PostViews } from "@/components/blog/post-views";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { BlogPost } from "@/lib/content";
import { postDay } from "@/lib/content-values";
import { getTagColorClass } from "@/lib/tag-colors";
import { cn } from "@/lib/utils";

// One colour dot per category, each naming the category and the post's tags on hover.
// Server pages use it too: the dot is built here, on the client side, so the
// tooltip trigger renders the same span on the server and in the browser
export function PostTagDots({
  post,
  className,
  dotClassName = "h-1.5 w-1.5",
}: {
  post: Pick<BlogPost, "id" | "tags" | "tagColors"> &
    Partial<Pick<BlogPost, "postTags">>;
  className?: string;
  dotClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {post.tags?.map((tag) => (
        <Tooltip key={`${post.id}-${tag}`}>
          <TooltipTrigger asChild>
            <span
              className={cn(
                "inline-flex shrink-0 rounded-full",
                dotClassName,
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
  );
}

/**
 * A post in the blog list. Rows fade the rest of their `group/list` parent on
 * hover. A month row leads with the day and ends with the category dots; a
 * flat row (pinned posts, or a list sorted by views or title, which has no
 * month headings) leads with the dots and shows the full date on the right.
 */
export function PostRow({
  post,
  flat = false,
}: {
  post: BlogPost;
  flat?: boolean;
}) {
  return (
    <article
      className="group hover:!opacity-100 hit-area-y-2 relative flex items-center justify-between gap-2 transition-opacity duration-1000 ease-out hover:duration-50 group-hover/list:opacity-30"
      style={{ pointerEvents: "auto" }}
    >
      <div className="relative z-10 flex min-w-0 items-center gap-2">
        {flat ? (
          <div className="flex h-6 w-6 items-center justify-center">
            <PostTagDots post={post} />
          </div>
        ) : (
          post.date && <PostDayBadge date={post.date} />
        )}
        <BlogPostHoverCard post={post}>
          <Link
            className="relative z-10 min-w-0 cursor-pointer truncate text-foreground leading-relaxed"
            href={`/blog/${post.slug}`}
          >
            {post.title}
          </Link>
        </BlogPostHoverCard>
        {!flat && <PostTagDots post={post} />}
      </div>
      <div className="relative z-10 flex shrink-0 items-center gap-3 text-muted-foreground text-xs tabular-nums">
        <PostViews compact slug={post.slug} />
        {flat && post.date && (
          <time className="hidden sm:block" dateTime={post.date}>
            {formatDate(postDay(post.date), "MMM d, yyyy")}
          </time>
        )}
      </div>
    </article>
  );
}
