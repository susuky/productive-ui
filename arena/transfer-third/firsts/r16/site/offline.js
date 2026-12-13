const scope = self.registration.scope
const store = 'cookbook:' + scope
const files = ['index.html', 'art.js', 'app.css', 'app.js', 'samples.js']
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(store)
  await cache.addAll(files.map(f => new Request(new URL(f, scope), {cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return
  const path = new URL(e.request.url)
  path.search = ''
  const file = path.href === scope ? 'index.html' : files.find(f => new URL(f,scope).href === path.href)
  if(!file) return
  e.respondWith(caches.open(store).then(async cache => {
    try {
      const response = await fetch(e.request)
      if(response.ok) return response
    } catch {}
    return cache.match(new URL(file,scope))
  }))
})
