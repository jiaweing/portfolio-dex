// The stale-code guard: a page whose code is gone from the site (it is older
// than the deploy, or a chunk failed to load) loads again once, at once,
// since it is broken anyway. Once per build: the mark is kept in
// sessionStorage (lib/fresh-build.ts claimReload), so a file that stays
// missing never makes the page loop.
//
// It runs as an inline script at the top of every page (app/layout.tsx),
// before any of the site's code: a chunk that the page's HTML names and
// that fails to load would otherwise fail before React starts, with no
// listener of the app in place to see it.

import {
  claimReload,
  isBuiltCodeUrl,
  isStaleCodeError,
  type ReloadMarks,
} from "./fresh-build";

const BACKSLASH = String.fromCharCode(92);

/** A failed load or an error, as the window reports it. */
export interface GuardEvent {
  error?: unknown;
  message?: unknown;
  reason?: unknown;
  target?: { href?: unknown; src?: unknown; tagName?: unknown } | null;
}

/** What the guard uses of the page's window. */
export interface GuardWindow {
  addEventListener: (
    type: "error" | "unhandledrejection",
    listener: (event: GuardEvent) => void,
    capture?: boolean
  ) => void;
  location: { origin: string; reload: () => void };
  readonly sessionStorage: ReloadMarks;
}

/**
 * Listens for code of this build that fails to load and loads the page
 * again once. Uses nothing outside its own body and its arguments: its text
 * is the inline script (staleCodeGuardScript).
 */
export function staleCodeGuard(
  win: GuardWindow,
  build: string,
  claim: typeof claimReload,
  isStale: typeof isStaleCodeError,
  isBuilt: typeof isBuiltCodeUrl
): void {
  const reload = () => {
    let marks: ReloadMarks;
    try {
      marks = win.sessionStorage;
    } catch {
      return;
    }
    if (claim(marks, { build, kind: "stale-code" })) {
      win.location.reload();
    }
  };
  // Capture: a script or style that fails to load does not bubble.
  win.addEventListener(
    "error",
    (event) => {
      const { target } = event;
      const tag = typeof target?.tagName === "string" ? target.tagName : "";
      let file: unknown = null;
      if (tag.toUpperCase() === "SCRIPT") {
        file = target?.src;
      } else if (tag.toUpperCase() === "LINK") {
        file = target?.href;
      }
      if (
        (typeof file === "string" && isBuilt(file, win.location.origin)) ||
        isStale(event.error) ||
        isStale(event.message)
      ) {
        reload();
      }
    },
    true
  );
  win.addEventListener("unhandledrejection", (event) => {
    if (isStale(event.reason)) {
      reload();
    }
  });
}

/** The inline script that starts the guard for a build. */
export function staleCodeGuardScript(build: string): string {
  const id = JSON.stringify(build).replaceAll("<", `${BACKSLASH}u003c`);
  return `(${staleCodeGuard.toString()})(window,${id},${claimReload.toString()},${isStaleCodeError.toString()},${isBuiltCodeUrl.toString()});`;
}
