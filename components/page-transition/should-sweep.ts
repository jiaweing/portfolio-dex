/* Which link clicks get the page sweep. Only a move to another page of the
   site does: the sweep marks a page change, so anything that keeps the
   page (a jump within it, a project opening in its dialog) stays instant. */

/** Add this attribute to a link to keep it out of the sweep */
export const SKIP_ATTRIBUTE = "data-glimm-skip";

/** Paths the app does not render as pages: files, feeds and endpoints */
const NOT_A_PAGE = /^\/(api|r|_next|\.well-known)\/|\.[a-z][a-z0-9]{1,4}$/i;

/** A project opens in a dialog over the page it was clicked on */
const PROJECT_DIALOG = /^\/projects\/[^/]+\/?$/;

type Place = Pick<Location, "href" | "origin" | "pathname" | "search">;

/** The path to sweep to, or null when the address is not another page */
export function sweepPath(href: string, here: Place): string | null {
  let url: URL;
  try {
    url = new URL(href, here.href);
  } catch {
    return null;
  }
  if (url.origin !== here.origin) {
    return null;
  }
  // The same page: a jump to a section, or a click on the current link
  if (url.pathname === here.pathname && url.search === here.search) {
    return null;
  }
  if (NOT_A_PAGE.test(url.pathname) || PROJECT_DIALOG.test(url.pathname)) {
    return null;
  }
  return url.pathname + url.search + url.hash;
}

/** The path to sweep to, or null when the click is left to the browser */
export function shouldSweep(
  anchor: HTMLAnchorElement,
  here: Place
): string | null {
  if (anchor.hasAttribute(SKIP_ATTRIBUTE) || anchor.hasAttribute("download")) {
    return null;
  }
  if (anchor.target && anchor.target !== "_self") {
    return null;
  }
  const href = anchor.getAttribute("href");
  return href ? sweepPath(href, here) : null;
}
