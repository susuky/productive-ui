const scope=self.registration.scope;
const store='weekend-menu:'+scope;
const resources=['index.html','style.css','art.js','examples.js','app.js'].map(p=>scope+p);
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const files=await caches.open(store);
    await files.addAll(resources.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  url.search='';
  const path=url.href===scope?scope+'index.html':url.href;
  if(e.request.method==='GET'&&resources.includes(path)){
    e.respondWith(caches.open(store).then(c=>c.match(path)).then(r=>r||fetch(e.request)));
  }
});
