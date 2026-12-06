const CACHE='stillwork-experience-56-candidate';
const ASSETS=['./','./index.html','./demo.css','./finish.css?v=35','./v08.css?v=35','./demo.js?v=56','./experience.css?v=56','./stillwork-mark.svg','../assets/fonts/manrope-latin.woff2'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
    return response;
  }).catch(async()=>{const cache=await caches.open(CACHE);return await cache.match(event.request)||event.request.mode==='navigate'&&await cache.match('./index.html');}));
});
