const base = self.registration.scope;
const page = new URL('index.html',base).href;
const cacheName = 'meal-planner-'+base;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.add(page)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const url = new URL(event.request.url);
  url.hash=''; url.search='';
  if (event.request.mode!=='navigate'||![page,base].includes(url.href)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try {
      const res=await fetch(event.request);
      if(res.ok)await cache.put(page,res.clone());
      return res;
    } catch {
      return cache.match(page);
    }
  })());
});
