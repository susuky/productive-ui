const cacheName = "loomlet-jump-wave25";
const files = ["./", "index.html", "style.css", "app.js", "starter.loomlet.json", "Newsreader.woff2", "manrope-latin.woff2"]
  .map(file => new URL(file, self.registration.scope).href);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  url.search = "";
  if (event.request.method !== "GET" || !files.includes(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    try {
      const response = await fetch(event.request);
      if (response.ok) event.waitUntil(cache.put(url.href, response.clone()));
      return response;
    } catch {
      return await cache.match(url.href) || Response.error();
    }
  }));
});
