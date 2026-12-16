const prefix = 'patchsheet-' + self.registration.scope;
const cacheName = prefix + '-1';
const files = ['./', 'index.html', 'app.js', 'style.css', 'csv.js', 'mark.svg', 'example.csv'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName)
    .then(cache => cache.addAll(files.map(url => new Request(url, {cache: 'reload'}))))
    .then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys()
    .then(names => Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(request, {ignoreSearch: true}) || fetch(request)
  ));
});
