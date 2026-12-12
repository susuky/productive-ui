const cacheName = 'seed-library:' + self.registration.scope;
const files = ['./', './index.html', './lots.json', './library.css', './prints.js', './library.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName);
    return cache.match(event.request, {ignoreSearch:true});
  }));
});
