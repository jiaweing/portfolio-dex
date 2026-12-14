import { BUILD_ID } from "@/lib/build-id";
import { deployedCommit } from "@/lib/server-log";

// The build that is deployed now. An open page compares it with its own
// (lib/build-watch.ts) and loads again, quietly, when a deploy has replaced
// it. Never kept by a cache: the service worker only keeps page loads.
// The commit (when the server knows it) ties the version an error screen
// shows to the code.

export const dynamic = "force-dynamic";

export function GET(): Response {
  return Response.json(
    { build: BUILD_ID, commit: deployedCommit() },
    { headers: { "Cache-Control": "private, no-cache, no-store" } }
  );
}
