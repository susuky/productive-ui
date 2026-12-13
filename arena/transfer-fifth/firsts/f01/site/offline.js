const home = self.registration.scope;
const key = 'axial-' + home;
self.addEventListener('install', e => e.waitUntil(caches.open(key).then(c => c.add(new URL('index.html',home))).then(()=>self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url=new URL(e.request.url);
  if(e.request.method !== 'GET' || ![home,home+'index.html'].includes(url.origin+url.pathname)) return;
  e.respondWith(fetch(e.request).then(response=>{
    if(response.ok) {
      const copy = response.clone();
      return caches.open(key).then(c=>c.put(home+'index.html',copy)).then(()=>response,()=>response);
    }
    return response;
  }).catch(()=>caches.open(key).then(c=>c.match(home+'index.html'))));
});
