const base = self.registration.scope;
const cacheName = 'weekend-v1-' + base;
const assets = ['index.html','kitchen.css','kitchen.js','app.js','examples.js','pot.svg'].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  url.search='';
  const target=url.href===base?assets[0]:url.href;
  if(event.request.method==='GET' && assets.includes(target)) {
    event.respondWith(caches.open(cacheName).then(cache=>cache.match(target)).then(found=>found || fetch(event.request)));
  }
});
