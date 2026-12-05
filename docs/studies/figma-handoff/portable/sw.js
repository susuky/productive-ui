const CACHE='aftertaste-figma-portable-20';
const ASSETS=['./','./index.html','./styles.css','./app.js','./mark.svg','./external-master.css','./external-archive.css','./token-names.css','./design-system.tokens.json'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
 event.respondWith(fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
  return response;
 }).catch(async()=>await caches.match(event.request)||event.request.mode==='navigate'&&await caches.match('./index.html')));
});