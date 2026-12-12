const cacheName = "loomlet-1";
const files = ["./", "index.html", "style.css", "app.js", "Newsreader.woff2", "manrope-latin.woff2"]
  .map(file => new URL(file, self.registration.scope).href);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  url.search = "";
  if (!files.includes(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(event.request, {ignoreSearch: true}) || fetch(event.request)));
});
