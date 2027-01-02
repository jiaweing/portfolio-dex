import { BUILD_ID } from "./build-id";
import {
  type ClientErrorKind,
  type ClientErrorReport,
  formatErrorReport,
  scrubSecrets,
  stripUrlQuery,
} from "./tracing";

/**
 * What a visitor sees and copies when something fails (an error id and the
 * build), and the report the browser sends so that id finds a line in the
 * server log (app/api/client-errors). The same report goes to Plausible as
 * an event, for counts. Reports carry no visitor details: the site has no
 * accounts, and text that looks like an email or a key is taken out.
 */

/** Reports one page sends before it stops (a render loop must not flood). */
export const MAX_REPORTS_PER_PAGE = 10;

const sent = new Set<string>();

/** The text a visitor pastes into a message. */
export function reportText(errorId: string): string {
  return formatErrorReport({
    errorId,
    page:
      typeof window === "undefined"
        ? undefined
        : stripUrlQuery(window.location.href),
    time: new Date(),
    version: BUILD_ID,
  });
}

/** What the window says about an uncaught error. */
export interface WindowErrorFacts {
  filename?: string;
  message?: string;
  stack?: string;
}

const NOISE = [
  /^Script error\.?$/i, // another site's script: no details to read
  /ResizeObserver loop/i, // the browser's own warning, harmless
  /^AbortError\b/, // a fetch the page cancelled on purpose
];

const EXTENSION_URL =
  /\b(?:chrome|moz|safari(?:-web)?|ms-browser)-extension:\/\//;

/**
 * Whether an uncaught error is not the site's: noise the browser raises,
 * a script from another origin, or a browser extension.
 */
export function isForeignError(
  facts: WindowErrorFacts,
  origin: string
): boolean {
  const message = facts.message ?? "";
  if (NOISE.some((pattern) => pattern.test(message))) {
    return true;
  }
  if (facts.filename && !facts.filename.startsWith(origin)) {
    return true;
  }
  return EXTENSION_URL.test(facts.stack ?? "");
}

/** "Name: message" of anything thrown. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }
  if (typeof error === "string") {
    return error;
  }
  try {
    return JSON.stringify(error)?.slice(0, 300) ?? "Unknown error";
  } catch {
    return "Unknown error";
  }
}

type PlausibleFn = (
  event: string,
  options?: { props?: Record<string, string> }
) => void;

/** How the browser opened this page, when it says. */
function loadedBy(): string | undefined {
  const [entry] = performance.getEntriesByType("navigation");
  return (entry as PerformanceNavigationTiming | undefined)?.type;
}

/** Send a report. Never throws; each id is sent once. */
export function reportClientError(input: {
  error?: unknown;
  errorId: string;
  kind: ClientErrorKind;
  message?: string;
  /** The page loads again right after this report. */
  reloading?: boolean;
}): void {
  if (
    typeof window === "undefined" ||
    sent.has(input.errorId) ||
    sent.size >= MAX_REPORTS_PER_PAGE
  ) {
    return;
  }
  sent.add(input.errorId);
  const error = input.error;
  const stack = error instanceof Error ? error.stack : undefined;
  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : undefined;
  const page = stripUrlQuery(window.location.href).slice(0, 500);
  const report: ClientErrorReport = {
    build: BUILD_ID || undefined,
    digest,
    errorId: input.errorId,
    kind: input.kind,
    loadedBy: loadedBy(),
    message: scrubSecrets(input.message ?? errorMessage(error)).slice(0, 1000),
    openSeconds: Math.round(performance.now() / 1000),
    referrer: document.referrer
      ? stripUrlQuery(document.referrer).slice(0, 500)
      : undefined,
    reloading: input.reloading || undefined,
    screen: `${window.innerWidth}x${window.innerHeight}`,
    stack: stack ? scrubSecrets(stack).slice(0, 8000) : undefined,
    url: page,
  };
  // text/plain keeps this a simple request; keepalive lets it finish when
  // the page is closing.
  fetch("/api/client-errors", {
    body: JSON.stringify(report),
    headers: { "Content-Type": "text/plain" },
    keepalive: true,
    method: "POST",
  }).catch(() => undefined);
  const plausible = (window as { plausible?: PlausibleFn }).plausible;
  try {
    plausible?.(input.kind === "not_found" ? "404" : "Client error", {
      props: {
        error_id: input.errorId,
        kind: input.kind,
        path: window.location.pathname,
        version: BUILD_ID,
      },
    });
  } catch {
    // Counting is a nice to have; the server log has the report.
  }
}

/** Forget what was sent (tests). */
export function resetErrorReports(): void {
  sent.clear();
}
