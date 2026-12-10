const WRITTEN_DAY = /^(\d{4})-(\d{2})-(\d{2})/;

/** The calendar day a post is dated, as its author wrote it. Built from the
    year, month and day in the text, so a server in UTC and a reader in any
    time zone print the same day. */
export function postDay(date: string): Date {
  const match = WRITTEN_DAY.exec(date);
  if (!match) return new Date(date);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/** A web address that a link can use: "example.com" becomes
    "https://example.com", so the browser does not read it as a page of this site */
export function absoluteUrl(url: string | undefined): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) return;
  return HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** A route slug as the file is named. Next hands "$" over as "%24" */
export function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

/** Projects whose own domain no longer exists (checked 10 Dec 2026). The
    address stays on record for the icon; the Website link is not drawn */
const GONE_SITES = new Set([
  "been",
  "insanity",
  "loot",
  "winner",
  "verify-supply-tf",
  // Their servers answer 503 since 10 Dec 2026. Remove once they are back
  "base-7",
  "vephius",
]);

export const isSiteGone = (projectSlug: string) => GONE_SITES.has(projectSlug);
