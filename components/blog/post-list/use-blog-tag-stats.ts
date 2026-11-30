import { useMemo } from "react";
import type { BlogPost } from "@/lib/content";
import {
  countValues,
  firstColors,
  matchesSelection,
  sortedValues,
} from "@/lib/facets";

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
        posts.filter((post) =>
          matchesSelection(selectedPostTags, (t) => post.postTags?.includes(t))
        ),
        tagsOf
      ),
    [posts, selectedPostTags]
  );

  const postTagCounts = useMemo(
    () =>
      countValues(
        posts.filter((post) =>
          matchesSelection(selectedTags, (t) => post.tags?.includes(t))
        ),
        postTagsOf
      ),
    [posts, selectedTags]
  );

  return { allTags, allPostTags, tagColors, tagCounts, postTagCounts };
}
