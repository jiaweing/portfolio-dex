import { useMemo } from "react";
import type { BlogPost } from "@/lib/content";

// Tag lists, colours and counts derived from the posts and the active filters.
export function useBlogTagStats(
  posts: BlogPost[],
  selectedTags: string[],
  selectedPostTags: string[]
) {
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags ?? []) {
        tags.add(tag);
      }
    }
    return [...tags].sort((a, b) => a.localeCompare(b));
  }, [posts]);

  const allPostTags = useMemo(() => {
    const tags = new Set<string>();
    for (const post of posts) {
      for (const tag of post.postTags ?? []) {
        tags.add(tag);
      }
    }
    return [...tags].sort((a, b) => a.localeCompare(b));
  }, [posts]);

  const tagColors = useMemo(() => {
    const colorMap: Record<string, string> = {};
    for (const post of posts) {
      for (const tag of post.tags ?? []) {
        const color = post.tagColors?.[tag];
        if (color && !colorMap[tag]) {
          colorMap[tag] = color;
        }
      }
    }
    return colorMap;
  }, [posts]);

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const post of posts) {
      const matchesPostTags =
        selectedPostTags.length === 0 ||
        selectedPostTags.some((t) => post.postTags?.includes(t));
      if (!matchesPostTags) continue;
      for (const tag of post.tags ?? []) {
        counts[tag] = (counts[tag] ?? 0) + 1;
      }
    }
    return counts;
  }, [posts, selectedPostTags]);

  const postTagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const post of posts) {
      const matchesCat =
        selectedTags.length === 0 ||
        selectedTags.some((t) => post.tags?.includes(t));
      if (!matchesCat) continue;
      for (const tag of post.postTags ?? []) {
        counts[tag] = (counts[tag] ?? 0) + 1;
      }
    }
    return counts;
  }, [posts, selectedTags]);

  return { allTags, allPostTags, tagColors, tagCounts, postTagCounts };
}
