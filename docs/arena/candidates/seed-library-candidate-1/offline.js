const shelf = 'seed-library-' + self.registration.scope;
const entry = new URL('index.html', self.registration.scope);
const files = ['index.html','lots.json','app.js','flora.js','style.css'].map(path=>new URL(path, entry).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(shelf).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event=>{
  const url = new URL(event.request.url);
  url.search = '';
  const path = url.href === self.registration.scope ? entry.href : url.href;
  if (event.request.method === 'GET' && files.includes(path)) {
    event.respondWith(fetch(event.request).catch(()=>caches.open(shelf).then(cache=>cache.match(path))));
  }
});
