// The rules that keep an open page on the deployed build, with no browser
// or React in them so they are tested on their own. The build check
// (lib/build-watch.ts) and the stale-code guard (lib/stale-code-guard.ts)
// run them.
//
// claimReload, isStaleCodeError and isBuiltCodeUrl use nothing outside
// their own body: the stale-code guard sends their text to the page as an
// inline script, which runs before any of the site's code.

/** The part of sessionStorage the guards use. */
export type ReloadMarks = Pick<Storage, "getItem" | "setItem">;

/**
 * Why the page loads again, and for which build: "deploy" names the new
 * build /version.json answered, the others the page's own build.
 */
export interface ReloadReason {
  build: string;
  kind: "deploy" | "new-worker" | "stale-code";
}

/**
 * Marks a reload as done and answers true, or answers false when it was
 * done before in this tab: a page that loads again for the same reason and
 * build stops there, so a broken file or a wrong answer never loops. Storage
 * that cannot be written (private mode on some browsers) answers false too.
 * The key is "site-reload:<kind>:<build>".
 */
export function claimReload(marks: ReloadMarks, reason: ReloadReason): boolean {
  const key = `site-reload:${reason.kind}:${reason.build}`;
  try {
    if (marks.getItem(key) !== null) {
      return false;
    }
    marks.setItem(key, String(Date.now()));
    return marks.getItem(key) !== null;
  } catch {
    return false;
  }
}

/**
 * Whether an error (or a rejection's reason, or an error's message) is code
 * of a build that is gone: what Next, webpack and the browsers say when a
 * chunk of code or styles could not be loaded.
 */
export function isStaleCodeError(error: unknown): boolean {
  const staleCode =
    // biome-ignore lint/performance/useTopLevelRegex: the guard's inline script runs this function's text alone
    /ChunkLoadError|Loading (?:CSS )?chunk [\w./-]+ failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;
  if (typeof error === "string") {
    return staleCode.test(error);
  }
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const { message, name } = error as { message?: unknown; name?: unknown };
  return (
    name === "ChunkLoadError" ||
    (typeof message === "string" && staleCode.test(message))
  );
}

/** Whether a script or style that failed to load is the site's built code. */
export function isBuiltCodeUrl(url: string, origin: string): boolean {
  try {
    const parsed = new URL(url, origin);
    return (
      parsed.origin === origin && parsed.pathname.startsWith("/_next/static/")
    );
  } catch {
    return false;
  }
}

/** The deployed build in an answer of /version.json, or null. */
export function deployedBuild(answer: unknown): string | null {
  if (typeof answer !== "object" || answer === null) {
    return null;
  }
  const { build } = answer as { build?: unknown };
  return typeof build === "string" && build.length > 0 && build.length < 200
    ? build
    : null;
}

/** What the page is doing when a reload is waiting. */
export interface PageMoment {
  /** A text field, a menu or an editable area has the keyboard. */
  editing: boolean;
  /** Something on the page asks to hold a reload (useQuietReloadHold). */
  held: boolean;
  /** The tab is not shown (another tab, a minimised window). */
  hidden: boolean;
  /** No input for a while, or the page has only just loaded. */
  idle: boolean;
  /** The visitor has just moved to another screen of the site. */
  navigated: boolean;
  /** A form field holds typing that was not sent. */
  unsaved: boolean;
}

/**
 * The rule for a waiting reload: never while the visitor types, has typing
 * that was not sent, or a part of the page holds it off; otherwise
 * when the tab is idle or not shown, or when the visitor moves to another
 * screen (which then loads in full instead of in place). Nothing is shown
 * while it waits.
 */
export function shouldReloadNow(moment: PageMoment): boolean {
  if (moment.editing || moment.unsaved || moment.held) {
    return false;
  }
  return moment.hidden || moment.idle || moment.navigated;
}

/** Elements that take typing: the keyboard is in use while one has focus. */
export function isEditable(
  element: { isContentEditable?: boolean; tagName?: string } | null
): boolean {
  if (!element) {
    return false;
  }
  const tag = element.tagName?.toUpperCase();
  return (
    element.isContentEditable === true ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  );
}
