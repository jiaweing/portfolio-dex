import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import {
  isMainCard,
  MAIN_CARD,
  type ShareCard,
  SITE_URL,
  WRAPPED_PATH,
} from "./share-config";
import { cardImageUrl } from "./share-formats";
import { sharePath } from "./share-links";

/* Link previews for /2026 and each chapter's page. Every one carries its own
   finished card (1200 x 630) for Open Graph and X's large image card. */

export function wrappedMetadata(card: ShareCard = MAIN_CARD): Metadata {
  const isMain = isMainCard(card);
  const path = sharePath(card);
  const image = cardImageUrl(card, "wide");
  const title = isMain ? "2026 Wrapped" : `${card.title} · 2026 Wrapped`;
  const base = generateMetadata({
    title,
    description: card.description,
    image,
    url: path,
    // A chapter's page is the whole Wrapped opened at that chapter. It
    // exists for link previews; search engines should list /2026 itself.
    noIndex: !isMain,
  });
  const images = [
    { url: image, width: 1200, height: 630, alt: card.alt, type: "image/png" },
  ];
  return {
    ...base,
    title,
    keywords: [
      "Jia Wei Ng",
      "2026 Wrapped",
      "year in review",
      "A Major",
      "Ryu",
      "founder",
    ],
    authors: [{ name: "Jia Wei Ng", url: SITE_URL }],
    alternates: {
      canonical: isMain ? WRAPPED_PATH : path,
    },
    openGraph: {
      ...base.openGraph,
      title: `${title} · Jia Wei Ng`,
      url: `${SITE_URL}${path}`,
      type: "website",
      images,
    },
    twitter: {
      ...base.twitter,
      card: "summary_large_image",
      title: `${title} · Jia Wei Ng`,
      images,
    },
  };
}
