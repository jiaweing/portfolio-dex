import { claimReload, isStaleCodeError, type ReloadMarks } from "./fresh-build";

// A crash that only happens when one page holds code of two builds. Next
// reads a link's prefetch before it checks which build it came from, so a
// tab left open across a deploy can load the new build's code next to its
// own. A part of one build then asks the other for a function under a name
// it does not have: "(0,c.f) is not a function" (#365). Drawing the page
// again uses the same mixed code; only a full load gets one whole build.

const MIXED_CODE = [
  // A function imported from another module that is not there. Safari writes
  // "(0,c.f)", Chrome "(0 , c.f)", Firefox "(0, c.f)"
  /\(0\s*,\s*[\w$]+\.[\w$]+\)\s+is not a (?:function|constructor)/,
  // Turbopack: a module none of the loaded files holds
  /module factory is not available/,
  // React: a component that was imported as undefined
  /Minified React error #130\b/,
];

/** Whether a crash comes from built code that is mixed, or gone. */
export function isBrokenCodeError(error: unknown): boolean {
  if (isStaleCodeError(error)) {
    return true;
  }
  return (
    error instanceof Error &&
    MIXED_CODE.some((pattern) => pattern.test(error.message))
  );
}

/** What the decision to load the page again uses of the page. */
export interface CrashedPage {
  build: string;
  marks: () => ReloadMarks;
  online: boolean;
}

/**
 * Whether a crashed page loads again by itself: only for broken code, only
 * with a network, and once per build in a tab. It shares its mark with the
 * stale-code guard (lib/stale-code-guard.ts), so the two never add up to a
 * loop: a crash that comes back stays on the error screen.
 */
export function claimCrashReload(error: unknown, page: CrashedPage): boolean {
  if (!(page.online && isBrokenCodeError(error))) {
    return false;
  }
  try {
    return claimReload(page.marks(), {
      build: page.build,
      kind: "stale-code",
    });
  } catch {
    // Storage that may not be used at all throws when it is asked for
    return false;
  }
}
