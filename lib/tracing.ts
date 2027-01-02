/**
 * Request ids and error ids: how a problem a visitor reports is found again
 * in the server logs.
 *
 * - Every request to the server gets a request id: the `x-request-id` the
 *   caller sent (when it is well formed) or a fresh one. proxy.ts puts it on
 *   the request and the response, and the server's log lines carry it.
 * - What a visitor sees and copies is the error id: 8 characters. For an
 *   error the server rendered it is the digest Next gives the error; for one
 *   in the browser it is random. The report the browser sends carries it.
 *
 * Shared by the browser and the server, so nothing here touches `window`.
 */

/** Header carrying the request id, in both directions. */
export const REQUEST_ID_HEADER = "x-request-id";

/** Characters of an error id. */
export const ERROR_ID_LENGTH = 8;

/** Shown as the version when a build has no id (local runs). */
export const UNKNOWN_VERSION = "dev";

const REQUEST_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,63}$/;

/** Whether `value` may be kept as a request id (bounded, no spaces). */
export function isValidRequestId(value: unknown): value is string {
  return typeof value === "string" && REQUEST_ID_PATTERN.test(value);
}

/** The caller's request id when well formed, else a new one. */
export function resolveRequestId(incoming: string | null | undefined): string {
  return isValidRequestId(incoming) ? incoming : crypto.randomUUID();
}

/** A new random error id, 8 hex characters. */
export function newErrorId(): string {
  // Each byte gives two hex characters, so half as many bytes as characters
  const bytes = crypto.getRandomValues(new Uint8Array(ERROR_ID_LENGTH / 2));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
}

/** The version text shown next to an error id. */
export function versionLabel(build: string | null | undefined): string {
  return build && build.length > 0 ? build : UNKNOWN_VERSION;
}

export interface ErrorReportInput {
  errorId: string;
  /** The page address, without the query string. */
  page?: string | null;
  /** The full request id, when there is one. */
  requestId?: string | null;
  time?: Date;
  version: string;
}

/**
 * The text the Copy button puts on the clipboard: short lines a visitor can
 * paste into a message. Only ids, build, page and time.
 */
export function formatErrorReport(input: ErrorReportInput): string {
  const lines = [
    `Error id: ${input.errorId}`,
    ...(input.requestId && input.requestId !== input.errorId
      ? [`Request id: ${input.requestId}`]
      : []),
    `Version: ${versionLabel(input.version)}`,
    ...(input.page ? [`Page: ${input.page}`] : []),
    `Time: ${(input.time ?? new Date()).toISOString()}`,
  ];
  return lines.join("\n");
}

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const BEARER = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/g;
const SECRET_PAIR =
  /\b(password|passwd|pwd|token|secret|api[_-]?key|authorization|cookie)(["']?\s*[:=]\s*["']?)[^\s"'&,;}]+/gi;
const KEY_LIKE =
  /\b(?:sk|pk|rk|whsec|ghp|gho|ghs|github_pat|xox[a-z])_[A-Za-z0-9_-]{12,}/g;

/**
 * Removes what must never reach a log from text a browser sent (messages
 * and stacks): email addresses, bearer and basic credentials, JWTs, API key
 * shapes and `password=`, `token=` style pairs.
 */
export function scrubSecrets(text: string): string {
  return text
    .replace(BEARER, "$1 [redacted]")
    .replace(JWT, "[redacted]")
    .replace(KEY_LIKE, "[redacted]")
    .replace(SECRET_PAIR, "$1$2[redacted]")
    .replace(EMAIL, "[email]");
}

const QUERY_OR_HASH = /[?#]/;

/** `url` without query string or hash (both can carry tokens). */
export function stripUrlQuery(url: string): string {
  const cut = url.search(QUERY_OR_HASH);
  return cut === -1 ? url : url.slice(0, cut);
}

/** What the browser reports. */
export type ClientErrorKind = "error" | "rejection" | "render" | "not_found";

const KINDS: readonly ClientErrorKind[] = [
  "error",
  "rejection",
  "render",
  "not_found",
];

export interface ClientErrorReport {
  build?: string;
  /** Next's digest of an error the server rendered. */
  digest?: string;
  errorId: string;
  kind: ClientErrorKind;
  /** How the browser opened the page: a visit, a reload, Back or Forward. */
  loadedBy?: string;
  message: string;
  /** Seconds since the page loaded: a long time may span a deploy. */
  openSeconds?: number;
  /** The page that sent the visitor here, without its query. */
  referrer?: string;
  /** The page loads again by itself after this report. */
  reloading?: true;
  /** Window size, "390x844". */
  screen?: string;
  stack?: string;
  url: string;
}

/** The largest report the server reads. */
export const CLIENT_ERROR_MAX_BYTES = 16_384;

const ERROR_ID_PATTERN = /^[A-Za-z0-9_-]{4,64}$/;
const LOADED_BY = ["navigate", "reload", "back_forward", "prerender"];
const SCREEN_PATTERN = /^\d{1,5}x\d{1,5}$/;
const BUILD_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

function text(value: unknown, max: number): string | undefined {
  return typeof value === "string" && value.length > 0
    ? value.slice(0, max)
    : undefined;
}

function seconds(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.round(value)
    : undefined;
}

/**
 * Reads a report a browser sent: the fields it knows, bounded, scrubbed
 * again (a browser can send anything) and addresses without their query.
 * Null when it is not a report.
 */
export function parseClientErrorReport(
  body: unknown
): ClientErrorReport | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }
  const raw = body as Record<string, unknown>;
  const kind = KINDS.find((k) => k === raw.kind);
  const errorId = text(raw.errorId, 64);
  const message = text(raw.message, 1000);
  const url = text(raw.url, 500);
  if (!(kind && errorId && message && url && ERROR_ID_PATTERN.test(errorId))) {
    return null;
  }
  const build = text(raw.build, 64);
  const digest = text(raw.digest, 64);
  const referrer = text(raw.referrer, 500);
  const screen = text(raw.screen, 11);
  const stack = text(raw.stack, 8000);
  return {
    build: build && BUILD_PATTERN.test(build) ? build : undefined,
    digest: digest && ERROR_ID_PATTERN.test(digest) ? digest : undefined,
    errorId,
    kind,
    loadedBy: LOADED_BY.find((way) => way === raw.loadedBy),
    message: scrubSecrets(message),
    openSeconds: seconds(raw.openSeconds),
    referrer: referrer ? scrubSecrets(stripUrlQuery(referrer)) : undefined,
    reloading: raw.reloading === true ? true : undefined,
    screen: screen && SCREEN_PATTERN.test(screen) ? screen : undefined,
    stack: stack ? scrubSecrets(stack) : undefined,
    url: scrubSecrets(stripUrlQuery(url)),
  };
}
