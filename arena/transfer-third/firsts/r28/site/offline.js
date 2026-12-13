const root=self.registration.scope;
const name='weekend-meals-'+root;
const files=['index.html','samples.js','art.js','kitchen.js','kitchen.css'];
const urls=files.map(file=>root+file);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(name).then(cache=>cache.addAll(urls)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  url.search='';
  const path=url.href===root?root+'index.html':url.href;
  if(event.request.method==='GET' && urls.includes(path)){
    event.respondWith(caches.open(name).then(cache=>cache.match(path)).then(hit=>hit||fetch(event.request)));
  }
});
