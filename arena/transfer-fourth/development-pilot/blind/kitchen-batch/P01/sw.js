const cacheName='weekend-prep:'+self.registration.scope;
const current=['./','./index.html','./kitchen.css','./examples.js','./mark.svg','./art.js','./kitchen.js'].map(url=>new URL(url,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(current.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.search='';
  if(current.includes(url.href)) event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return await cache.match(url.href)||fetch(event.request);
  })());
});
