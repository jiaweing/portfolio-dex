// Our own sites. A link to one of them opens in the same tab, so Back
// returns here. Only third-party links open a new tab.
const OWN_SITE =
  /^https?:\/\/([a-z0-9-]+\.)*(amajor\.ai|titan\.tf|jiaweing\.com|ryuhq\.com|updatenight\.com|renown\.tf|supply\.tf|decosmic\.com|base07\.com|j14\.workers\.dev|jiaweing\.github\.io|grub-app\.vercel\.app)([/?#:]|$)/i;

const FULL_URL = /^https?:\/\//i;

/** True for a full URL on one of our own sites. */
export function isOwnSite(href: string | null | undefined): boolean {
  return Boolean(href && OWN_SITE.test(href));
}

/** True for a full URL that leaves our sites: it opens in a new tab. */
export function isThirdParty(href: string | null | undefined): boolean {
  return Boolean(href && FULL_URL.test(href) && !isOwnSite(href));
}

/** `rel` and `target` for an `<a>`: a new tab only for third-party links. */
export function linkTarget(href: string | null | undefined) {
  return isThirdParty(href)
    ? { rel: "noopener noreferrer", target: "_blank" }
    : {};
}

/** Opens a link from a click handler, in a new tab only when third party. */
export function openLink(href: string) {
  if (isThirdParty(href)) {
    window.open(href, "_blank", "noopener,noreferrer");
  } else {
    window.location.assign(href);
  }
}
