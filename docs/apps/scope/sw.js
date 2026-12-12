const CACHE='scope-shell-v3-revisions';
const ASSETS=['./','./index.html','./styles.css','./model.js','./strings.js','./app.js','../../assets/fonts/manrope-latin.woff2'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  if(event.request.mode==='navigate')url.search='';
  const owned=url.pathname.startsWith(new URL('./',self.location).pathname)||url.pathname.endsWith('/assets/fonts/manrope-latin.woff2');
  if(!owned)return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(url.href,copy)));}
    return response;
  }).catch(()=>caches.open(CACHE).then(cache=>cache.match(url.href)).then(cached=>cached||Response.error())));
});
