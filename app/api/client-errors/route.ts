import type { NextRequest } from "next/server";

import { clientIp } from "@/lib/client-ip";
import { logLine, windowLimiter } from "@/lib/server-log";
import {
  CLIENT_ERROR_MAX_BYTES,
  parseClientErrorReport,
  REQUEST_ID_HEADER,
  resolveRequestId,
} from "@/lib/tracing";

export const dynamic = "force-dynamic";

// A browser reports an error it showed or caught (lib/error-report.ts), with
// the error id the visitor sees, so a pasted id finds this log line. A
// missing page is logged as info, everything else as an error.

/** Reports one address may send a minute. */
const allow = windowLimiter(20, 60_000);

/** Browsers name the page's origin; another site's page may not report. */
function fromThisSite(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }
  try {
    const host = new URL(origin).host;
    return (
      host === request.headers.get("host") ||
      host === request.headers.get("x-forwarded-host")
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  const requestId = resolveRequestId(request.headers.get(REQUEST_ID_HEADER));
  const answer = (status: number) =>
    new Response(null, {
      status,
      headers: { [REQUEST_ID_HEADER]: requestId },
    });

  if (!fromThisSite(request)) {
    return answer(403);
  }
  if (!allow(clientIp(request.headers))) {
    return answer(429);
  }
  const text = await request.text().catch(() => "");
  if (text.length === 0 || text.length > CLIENT_ERROR_MAX_BYTES) {
    return answer(400);
  }
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    return answer(400);
  }
  const report = parseClientErrorReport(body);
  if (!report) {
    return answer(400);
  }

  const { build: pageBuild, ...rest } = report;
  logLine(
    report.kind === "not_found" ? "info" : "error",
    report.kind === "not_found" ? "client_not_found" : "client_error",
    {
      requestId,
      ...rest,
      pageBuild,
      userAgent: request.headers.get("user-agent")?.slice(0, 300),
      language: request.headers.get("accept-language")?.slice(0, 100),
      country: request.headers.get("cf-ipcountry") ?? undefined,
    }
  );
  return answer(204);
}
