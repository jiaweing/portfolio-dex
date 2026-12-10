import { formatDate } from "date-fns";
import Link from "next/link";
import { PostTags } from "@/components/blog/PostTags";
import { RssFeedLink } from "@/components/blog/rss-feed-link";
import { HomeListHeading, Leader } from "@/components/home-list";
import type { BlogPost } from "@/lib/content";
import { postDay } from "@/lib/content-values";

/** The latest posts on the home page: one line each, the title, its
    category dots and a dotted line out to the day it went up */
export function HomeWriting({
  posts,
  total,
}: {
  posts: BlogPost[];
  total: number;
}) {
  return (
    <div>
      <HomeListHeading
        aside={
          <Link
            className="text-muted-foreground transition-colors hover:text-foreground"
            href="/blog"
          >
            all {total.toLocaleString("en")} posts{" "}
            <span aria-hidden="true" className="t-learn-arrow">
              →
            </span>
          </Link>
        }
        extra={<RssFeedLink />}
        title="writing"
      />
      <div className="space-y-1 text-sm leading-relaxed">
        {posts.map((post) => (
          <Link
            className="group flex min-w-0 items-center gap-2.5 py-1"
            href={`/blog/${post.slug}`}
            key={post.id}
          >
            <span className="min-w-0 truncate font-medium text-foreground underline-offset-4 group-hover:underline group-hover:decoration-foreground/30">
              {post.title}
            </span>
            <PostTags tagColors={post.tagColors} tags={post.tags} />
            <Leader />
            {post.date && (
              <time
                className="shrink-0 text-muted-foreground tabular-nums"
                dateTime={post.date}
              >
                {formatDate(postDay(post.date), "d MMM")}
                {/* A phone needs the room for the title */}
                <span className="hidden sm:inline">
                  {" "}
                  {formatDate(postDay(post.date), "yyyy")}
                </span>
              </time>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
