const store = 'seed-library-v1:' + self.registration.scope;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(store).then(cache =>
    cache.addAll(['./', './index.html', './seed.css', './botany.js', './desk.js', './lots.json'])
  ));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  event.respondWith(fetch(event.request).catch(() => caches.open(store)
    .then(cache => cache.match(event.request, {ignoreSearch: true}))));
});
