const shell = 'recall-shell-v1';
const assets = ['./', './index.html', './styles.css', './model.js', './app.js', '../../assets/fonts/manrope-latin.woff2'];
const urls = assets.map(asset => new URL(asset, self.location).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(shell).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !urls.includes(event.request.url)) return;
  event.respondWith(caches.open(shell).then(async cache => {
    try {
      const response = await fetch(event.request);
      if (response.ok) event.waitUntil(cache.put(event.request, response.clone()));
      return response;
    } catch {
      return await cache.match(event.request) || Response.error();
    }
  }));
});
