const cacheName = 'seed-library:' + self.registration.scope
const assets = ['./index.html','./style.css','./garden.js','./library.js','./lots.json']
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets.map(path => new Request(path,{cache:'reload'})))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return
  const requested = url.pathname === new URL(self.registration.scope).pathname ? './index.html' : event.request
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName)
    return cache.match(requested,{ignoreSearch:true})
  }))
})

