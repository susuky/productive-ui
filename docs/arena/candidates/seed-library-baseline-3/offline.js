const cache = 'seed-library-v1-' + self.registration.scope;
const entries = ['./', './index.html', './garden.css', './library.js', './botanical.js', './lots.json'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(cache).then(store => store.addAll(entries))
));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !entries.some(entry => new URL(entry, self.registration.scope).pathname === url.pathname)) return;
  event.respondWith(fetch(event.request).catch(() =>
    caches.open(cache).then(store => store.match(event.request, {ignoreSearch:true}))
  ));
});
