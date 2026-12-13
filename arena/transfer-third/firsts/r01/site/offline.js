// Restrict the offline copy to this installation of the register.
const base = self.registration.scope
const files = ['index.html', 'style.css', 'ledger.js'].map(name => new URL(name, base).href)
const cacheName = 'room-ledger:' + base

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)))
})

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  url.search = ''
  const path = url.href === base ? files[0] : url.href
  if (event.request.method !== 'GET' || !files.includes(path)) return
  event.respondWith(fetch(event.request).catch(() => caches.match(path, {cacheName})))
})
