const cacheName = 'seed-library-' + self.registration.scope;
self.addEventListener('install',event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(['./','./index.html','./botany.js','./app.js','./style.css','./lots.json'])));
});
self.addEventListener('activate',event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event => {
  if (!event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(event.request,{ignoreSearch:true}) || fetch(event.request)));
});
