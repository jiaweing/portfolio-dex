import type { Metadata } from "next";
import { generateMetadata, siteConfig } from "@/lib/metadata";

// Metadata for the /components docs. There are no pre-generated images in
// public/og for these pages, so they point at the dynamic /api/og image.
export function componentDocsMetadata({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url: string;
}): Metadata {
  const og = new URL("/api/og", siteConfig.url);
  og.searchParams.set("title", title);
  og.searchParams.set("subtitle", description);
  og.searchParams.set("type", "components");
  return generateMetadata({
    title,
    description,
    url,
    image: og.toString(),
    category: "components",
  });
}
