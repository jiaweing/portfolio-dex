import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  // Node gives each resolved address only 250ms to connect before trying the
  // next one, so slow networks fail server fetches with ETIMEDOUT even though
  // the host is reachable. Give connections a more forgiving window.
  const net = await import("node:net");
  net.setDefaultAutoSelectFamilyAttemptTimeout(2000);

  // The first line of each container: which build runs, from which commit
  const { logLine } = await import("./lib/server-log");
  logLine("info", "server_start", {});
}

function header(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string | undefined {
  const value = headers[name];
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Every error the server hits while rendering a page or answering a route,
 * as one log line. The digest is the error id the visitor's error screen
 * shows, and the request id is the one proxy.ts gave the request.
 */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  const { logLine } = await import("./lib/server-log");
  const { scrubSecrets, stripUrlQuery } = await import("./lib/tracing");
  const err = error as { digest?: unknown; message?: unknown; stack?: unknown };
  logLine("error", "server_error", {
    requestId: header(request.headers, "x-request-id"),
    errorId: typeof err.digest === "string" ? err.digest : undefined,
    method: request.method,
    path: scrubSecrets(stripUrlQuery(request.path)),
    routePath: context.routePath,
    routeType: context.routeType,
    renderSource: context.renderSource,
    message:
      typeof err.message === "string"
        ? scrubSecrets(err.message).slice(0, 1000)
        : String(error),
    stack:
      typeof err.stack === "string"
        ? scrubSecrets(err.stack).slice(0, 8000)
        : undefined,
    userAgent: header(request.headers, "user-agent")?.slice(0, 300),
  });
};
