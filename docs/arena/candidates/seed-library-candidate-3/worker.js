const cacheName = 'seed-library-v1-' + self.registration.scope;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(['./','index.html','app.js','style.css','botanicals.js','lots.json'])
  ));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    const stored = await cache.match(event.request, {ignoreSearch:true});
    return stored || fetch(event.request);
  }));
});
