
const key='weekend-meals:'+self.registration.scope;
const entry=new URL('index.html',self.registration.scope).href;
const assets=['index.html','style.css','art.js','planner.js'].map(f=>new URL(f,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(key);
  await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const target=new URL(event.request.url);
  target.search='';
  const url=target.href===self.registration.scope?entry:target.href;
  if(event.request.method!=='GET'||!assets.includes(url)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(key);
    try{
      const response=await fetch(event.request);
      if(response.ok)await cache.put(url,response.clone());
      return response;
    }catch{return cache.match(url)}
  })());
});

