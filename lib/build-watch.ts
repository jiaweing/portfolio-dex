// The build check of an open page. It asks /version.json which build is
// deployed: once at the start, when the window gets focus, when the tab is
// shown again and every few minutes. A different build waits for a safe
// moment (lib/fresh-build.ts shouldReloadNow), then the page loads again,
// quietly and once per build: the next change of screen, a tab left idle or
// hidden, never while the visitor types or has typing that was not sent.
//
// A new service worker that takes over a page an older one controlled
// waits for the same moment: the page then loads with the new build's
// worker and stores. A first install, with no worker before it, does not.
//
// The browser is passed in (WatchPage), so the timing is tested with fake
// timers; components/fresh-build.tsx connects it to the page.

import {
  claimReload,
  deployedBuild,
  type ReloadMarks,
  type ReloadReason,
  shouldReloadNow,
} from "./fresh-build";

/** How often an open tab asks which build is deployed. */
export const CHECK_EVERY_MS = 3 * 60_000;
/** No input for this long and the tab counts as idle. */
export const IDLE_MS = 60_000;
/** A page this young with no input yet: the visitor has barely started. */
export const JUST_LOADED_MS = 20_000;
/** How often a waiting reload looks for its moment again. */
export const RETRY_MS = 10_000;

/** What the check uses of the page. */
export interface WatchPage {
  /** This page's build (lib/build-id.ts BUILD_ID). */
  build: string;
  /** The answer of /version.json, read as JSON. */
  deployed: () => Promise<unknown>;
  /** Whether the page holds off a reload (useQuietReloadHold). */
  held: () => boolean;
  /** Whether the tab is not shown. */
  hidden: () => boolean;
  /** Whether a field that takes typing has the keyboard. */
  editing: () => boolean;
  /** The reload marks of this tab (sessionStorage). */
  marks: ReloadMarks;
  now: () => number;
  reload: () => void;
  /** Whether a form field holds typing that was not sent. */
  unsaved: () => boolean;
}

export interface BuildWatch {
  /** Asks which build is deployed (focus, tab shown, timer). */
  check: () => Promise<void>;
  /** The visitor typed, clicked or scrolled: the tab is not idle. */
  input: () => void;
  /** The visitor moved to another screen of the site. */
  navigated: () => void;
  /** The tab was hidden: a waiting reload may happen now. */
  hidden: () => void;
  /** Another service worker took over the page (controllerchange). */
  workerChanged: () => void;
  stop: () => void;
}

/**
 * Starts the check.
 * @param hadWorker whether a service worker controlled the page when it loaded
 */
export function watchBuild(page: WatchPage, hadWorker: boolean): BuildWatch {
  const loadedAt = page.now();
  let lastInput: number | null = null;
  let replaced = hadWorker;
  let waiting: ReloadReason | null = null;
  let retry: ReturnType<typeof setInterval> | undefined;
  let asking = false;

  const idle = () => {
    const now = page.now();
    if (lastInput !== null) {
      return now - lastInput >= IDLE_MS;
    }
    return now - loadedAt < JUST_LOADED_MS || now - loadedAt >= IDLE_MS;
  };

  const stopWaiting = () => {
    waiting = null;
    clearInterval(retry);
    retry = undefined;
  };

  const tryWaiting = (navigated: boolean) => {
    if (!waiting) {
      return;
    }
    const now = shouldReloadNow({
      editing: page.editing(),
      held: page.held(),
      hidden: page.hidden(),
      idle: idle(),
      navigated,
      unsaved: page.unsaved(),
    });
    if (!now) {
      return;
    }
    const reason = waiting;
    stopWaiting();
    // Done before for this reason and build: the reload did not help, so
    // the page stays as it is instead of loading again and again.
    if (claimReload(page.marks, reason)) {
      page.reload();
    }
  };

  const wait = (reason: ReloadReason) => {
    // A newer deploy replaces the build waited for; a new worker joins a
    // deploy that already waits.
    if (!waiting || reason.kind === "deploy") {
      waiting = reason;
    }
    tryWaiting(false);
    if (waiting && retry === undefined) {
      retry = setInterval(() => tryWaiting(false), RETRY_MS);
    }
  };

  const check = async () => {
    if (asking) {
      return;
    }
    asking = true;
    try {
      const build = deployedBuild(await page.deployed());
      if (build && build !== page.build) {
        wait({ build, kind: "deploy" });
      }
    } catch {
      // No network: asked again on the next focus or tick.
    } finally {
      asking = false;
    }
  };

  const timer = setInterval(check, CHECK_EVERY_MS);
  check();

  return {
    check,
    hidden: () => tryWaiting(false),
    input: () => {
      lastInput = page.now();
    },
    navigated: () => tryWaiting(true),
    stop: () => {
      clearInterval(timer);
      stopWaiting();
    },
    workerChanged: () => {
      if (replaced) {
        wait({ build: page.build, kind: "new-worker" });
      }
      replaced = true;
    },
  };
}
