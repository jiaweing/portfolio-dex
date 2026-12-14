import { type NextRequest, NextResponse } from "next/server";

import { REQUEST_ID_HEADER, resolveRequestId } from "@/lib/tracing";

// Every page and API request gets a request id (lib/tracing.ts): the
// caller's x-request-id when well formed, else a new one. Route handlers and
// the server error log (instrumentation.ts) read it from the request, and
// the response carries it back.
//
// The home page asked for as Markdown (an agent's Accept header) is served
// from /markdown.

export function proxy(request: NextRequest) {
  const requestId = resolveRequestId(request.headers.get(REQUEST_ID_HEADER));
  const headers = new Headers(request.headers);
  headers.set(REQUEST_ID_HEADER, requestId);

  const accept = request.headers.get("accept") || "";
  const response =
    request.nextUrl.pathname === "/" && accept.includes("text/markdown")
      ? NextResponse.rewrite(new URL("/markdown", request.url), {
          request: { headers },
        })
      : NextResponse.next({ request: { headers } });
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}

export const config = {
  // Not the built files or anything with a file extension
  matcher: "/((?!_next/|.*\\.[A-Za-z0-9]+$).*)",
};
