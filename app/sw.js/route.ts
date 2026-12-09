// The service worker address. The site has none now: it builds with
// Turbopack, which the old next-pwa worker never ran under. A browser that
// still keeps that worker asks here when it checks for an update and gets
// this one, which empties every cache the old worker kept, removes itself
// and loads each open tab once from the network. Nothing registers it, so a
// browser that never had a worker never runs it.

const REMOVE_SELF = `self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({ type: "window" });
      for (const tab of tabs) {
        tab.navigate(tab.url);
      }
    })()
  );
});
`;

export const dynamic = "force-dynamic";

export function GET(): Response {
  return new Response(REMOVE_SELF, {
    headers: {
      "Cache-Control": "private, no-cache, no-store",
      "Content-Type": "text/javascript; charset=utf-8",
    },
  });
}
