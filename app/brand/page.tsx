import { statSync } from "node:fs";
import { join } from "node:path";
import { BrandKit } from "@/components/brand-kit/brand-kit";
import { KIT_ZIP } from "@/components/brand-kit/data";
import { getBlogPosts } from "@/lib/content";
import { dynamicOgImage, generateMetadata } from "@/lib/metadata";

export const metadata = generateMetadata({
  title: "Brand kit",
  description:
    "The Jia Wei Ng brand kit: the wordmark, portraits, colours, typefaces and bios of jiaweing.com, free to download for articles, talks and podcasts.",
  url: "/brand",
  image: dynamicOgImage({
    title: "Brand kit",
    subtitle: "The name, the portraits, the colours and the type",
  }),
});

const MB = 1024 * 1024;

/** The size of the zip, read when the page is built: "2.9 MB" */
function zipSize(): string | null {
  try {
    const { size } = statSync(join(process.cwd(), "public", KIT_ZIP));
    return `${(size / MB).toFixed(1)} MB`;
  } catch {
    return null;
  }
}

export default async function BrandPage() {
  const posts = await getBlogPosts();
  // Rounded down to the ten, so the bio can say "more than"
  const postCount = Math.floor(posts.length / 10) * 10;

  return <BrandKit posts={postCount} zipSize={zipSize()} />;
}
