const shell = 'recall-shell-v2-import';
const assets = ['./', './index.html', './styles.css', './model.js', './app.js', './french.csv', '../../assets/fonts/manrope-latin.woff2'];
const urls = assets.map(asset => new URL(asset, self.location).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(shell).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate') url.search = '';
  if (event.request.method !== 'GET' || !urls.includes(url.href)) return;
  event.respondWith(caches.open(shell).then(async cache => {
    try {
      const response = await fetch(event.request);
      if (response.ok) event.waitUntil(cache.put(url.href, response.clone()));
      return response;
    } catch {
      return await cache.match(url.href) || Response.error();
    }
  }));
});
