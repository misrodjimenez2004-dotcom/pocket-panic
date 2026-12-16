// Each build has a distinct shell. Prefer the network for navigations.
const cacheName = "pocket-BUILD_ID";
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll([
        "/",
        "/manifest.webmanifest",
        "/icon.png",
        "/small.png",
        ...ASSET_LIST,
      ]);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("pocket-") && k !== cacheName) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).origin !== location.origin
  )
    return;
  e.respondWith(
    (async () => {
      if (e.request.mode === "navigate") {
        try {
          return await fetch(e.request);
        } catch {
          return caches.match("/");
        }
      }
      return (await caches.match(e.request, { ignoreVary: true })) || fetch(e.request);
    })(),
  );
});
