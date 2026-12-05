import {
  isMainCard,
  type ShareCard,
  SITE_URL,
  UTM_CAMPAIGN,
  WRAPPED_PATH,
} from "./share-config";

/* Where a share points: each card's page and the links for each network. */

/** The networks in the desktop menu, beside Copy link */
export const NETWORKS = [
  "x",
  "threads",
  "whatsapp",
  "telegram",
  "linkedin",
] as const;

export type Network = (typeof NETWORKS)[number];

export const NETWORK_LABEL: Record<Network | "copy" | "native", string> = {
  x: "X",
  threads: "Threads",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  linkedin: "LinkedIn",
  copy: "Copy link",
  native: "Share",
};

/** The page a card belongs to: /2026, or /2026/<slug> for a chapter */
export function sharePath(card: ShareCard) {
  return isMainCard(card) ? WRAPPED_PATH : `${WRAPPED_PATH}/${card.slug}`;
}

/**
 * The link a share points at. A chapter gets its own page, so it unfurls
 * with its own card, and the hash takes the reader straight to it.
 */
export function shareUrl(card: ShareCard, source: string, origin = SITE_URL) {
  const url = new URL(sharePath(card), origin);
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", UTM_CAMPAIGN);
  if (!isMainCard(card)) {
    url.searchParams.set("utm_content", card.slug);
    url.hash = card.anchor;
  }
  return url.toString();
}

/** Where each network's share button goes */
export function networkHref(
  network: Network,
  card: ShareCard,
  origin?: string
) {
  const url = shareUrl(card, network, origin);
  const text = card.text;
  const e = encodeURIComponent;
  switch (network) {
    case "x":
      return `https://x.com/intent/post?text=${e(text)}&url=${e(url)}`;
    case "threads":
      return `https://www.threads.com/intent/post?text=${e(`${text} ${url}`)}`;
    case "whatsapp":
      return `https://wa.me/?text=${e(`${text} ${url}`)}`;
    case "telegram":
      return `https://t.me/share/url?url=${e(url)}&text=${e(text)}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`;
    default:
      return url;
  }
}
