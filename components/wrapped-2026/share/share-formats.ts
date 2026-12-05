import { CARD_DIR, type ShareCard, SITE_URL } from "./share-config";

/* The ready-made images of every share card, one PNG per format, drawn by
   scripts/generate-2026-share-cards.ts into public/2026/og. */

/** Every card is drawn in each of these. Wide is the link preview. */
export const FORMATS = {
  wide: {
    width: 1200,
    height: 630,
    suffix: "",
    label: "Post",
    use: "Link previews, X and LinkedIn",
  },
  square: {
    width: 1080,
    height: 1080,
    suffix: "-square",
    label: "Square",
    use: "Instagram, Threads and LinkedIn posts",
  },
  portrait: {
    width: 1080,
    height: 1350,
    suffix: "-portrait",
    label: "Portrait",
    use: "Instagram and Threads, the tallest a feed post goes",
  },
  story: {
    width: 1080,
    height: 1920,
    suffix: "-story",
    label: "Story",
    use: "Instagram and WhatsApp stories, TikTok",
  },
} as const;

export type CardFormat = keyof typeof FORMATS;

/** The order the share menu offers them in */
export const FORMAT_ORDER: CardFormat[] = [
  "square",
  "portrait",
  "story",
  "wide",
];

/** The PNG of a card in /public, in one format */
export function cardImagePath(card: ShareCard, format: CardFormat) {
  return `${CARD_DIR}/${card.slug}${FORMATS[format].suffix}.png`;
}

/** A small square for the card picker in the share menu, 270 x 270 */
export function cardThumbPath(card: ShareCard) {
  return `${CARD_DIR}/${card.slug}-thumb.webp`;
}

/** The same PNG as an absolute URL, for Open Graph and X */
export function cardImageUrl(card: ShareCard, format: CardFormat) {
  return `${SITE_URL}${cardImagePath(card, format)}`;
}
