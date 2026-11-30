import type { Metadata } from "next";
import { dynamicOgImage, generateMetadata } from "@/lib/metadata";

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
  return generateMetadata({
    title,
    description,
    url,
    image: dynamicOgImage({
      title,
      subtitle: description,
      type: "components",
    }),
    category: "components",
  });
}
