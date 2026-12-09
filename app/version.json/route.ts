import { BUILD_ID } from "@/lib/build-id";

// The build that is deployed now. An open page compares it with its own
// (lib/build-watch.ts) and loads again, quietly, when a deploy has replaced
// it. Never kept by a cache: the service worker only keeps page loads.

export const dynamic = "force-dynamic";

export function GET(): Response {
  return Response.json(
    { build: BUILD_ID },
    { headers: { "Cache-Control": "private, no-cache, no-store" } }
  );
}
