import { BlogPostList } from "@/components/blog/BlogPostList";
import { getBlogPosts } from "@/lib/content";
import { generateMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export const metadata = generateMetadata({
  title: "Writing",
  description: "Thoughts on software engineering, design, and technology.",
  url: "/blog",
});

export default async function BlogPage() {
  const posts = await getBlogPosts();
  // The list shows neither of these, and the page carries every post
  const allPosts = posts.map(
    ({ cover: _cover, lastEdited: _lastEdited, ...post }) => post
  );

  return <BlogPostList allPosts={allPosts} ssrGeneratedAt={Date.now()} />;
}
