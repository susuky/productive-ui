const shell = 'area-studio-v4-wave27'
const files = ['./', './index.html', './styles.css', './model.js', './app.js', '../../assets/fonts/manrope-latin.woff2', './sample.json',
  './question.pdf','./solution.pdf','./triangle-question.pdf','./triangle-solution.pdf',
  './trapezoid-question.pdf','./trapezoid-solution.pdf','./evidence.md']
const urls = files.map(path => new URL(path, location.href).href)
self.addEventListener('install', event => {
  event.waitUntil(caches.open(shell).then(cache => cache.addAll(files)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.mode === 'navigate') { url.search = ''; url.hash = '' }
  if (event.request.method !== 'GET' || !urls.includes(url.href)) return
  event.respondWith(caches.open(shell).then(async cache => {
    try {
      const response = await fetch(event.request)
      if (response.status === 200) await cache.put(url.href, response.clone())
      return response
    } catch {
      return await cache.match(url.href) || Response.error()
    }
  }))
})
