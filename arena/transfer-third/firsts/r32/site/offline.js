const scope = self.registration.scope
const entry = new URL('index.html', scope).href
const cacheName = 'weekend-meals:' + scope
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(entry)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  url.search = ''
  if (event.request.mode !== 'navigate' || ![scope, entry].includes(url.href)) return
  event.respondWith(fetch(event.request).catch(async () => (await caches.open(cacheName)).match(entry)))
})
