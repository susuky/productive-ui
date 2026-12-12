const base = self.registration.scope
const cacheName = 'seed-library-' + base
const assets = ['index.html','style.css','app.js','lots.json','specimens.js'].map(file => base + file)
self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets))))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const url = event.request.url === base ? assets[0] : event.request.url
  if (assets.includes(url)) event.respondWith(caches.open(cacheName).then(cache=>cache.match(url)).then(file=>file || fetch(event.request)))
})
