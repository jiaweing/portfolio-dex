import { useMemo } from "react";
import type { BlogPost } from "@/lib/content";
import { countValues, firstColors, sortedValues } from "@/lib/facets";
import { inCategories, inPostTags } from "./post-filters";

const tagsOf = (post: BlogPost) => post.tags ?? [];
const postTagsOf = (post: BlogPost) => post.postTags ?? [];

// Tag lists, colours and counts derived from the posts and the active filters.
export function useBlogTagStats(
  posts: BlogPost[],
  selectedTags: string[],
  selectedPostTags: string[]
) {
  const allTags = useMemo(() => sortedValues(posts, tagsOf), [posts]);

  const allPostTags = useMemo(() => sortedValues(posts, postTagsOf), [posts]);

  const tagColors = useMemo(
    () =>
      firstColors(posts, (post) =>
        tagsOf(post).map((tag) => [tag, post.tagColors?.[tag]] as const)
      ),
    [posts]
  );

  // Each count only covers posts that pass the other filter
  const tagCounts = useMemo(
    () =>
      countValues(
        posts.filter((post) => inPostTags(post, selectedPostTags)),
        tagsOf
      ),
    [posts, selectedPostTags]
  );

  const postTagCounts = useMemo(
    () =>
      countValues(
        posts.filter((post) => inCategories(post, selectedTags)),
        postTagsOf
      ),
    [posts, selectedTags]
  );

  return { allTags, allPostTags, tagColors, tagCounts, postTagCounts };
}
