const shelf = 'seed-library-' + self.registration.scope;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(shelf).then(cache =>
    cache.addAll(['./', './index.html', './library.css', './library.js', './lots.json', './botanicals.svg'])));
});
self.addEventListener('fetch', event => {
  event.respondWith(caches.open(shelf).then(async cache =>
    (await cache.match(event.request)) || fetch(event.request)));
});
