import type { BlogPost } from "@/lib/content";
import { matchesSelection } from "@/lib/facets";

// The two blog filters: categories (post.tags) and tags (post.postTags).
// Each passes when nothing is selected or the post has any selected value.

export const inCategories = (post: BlogPost, selected: string[]) =>
  matchesSelection(selected, (tag) => post.tags?.includes(tag));

export const inPostTags = (post: BlogPost, selected: string[]) =>
  matchesSelection(selected, (tag) => post.postTags?.includes(tag));
