const scope=self.registration.scope
const resources=['index.html','style.css','art.js','kitchen.js','tomato.svg','basket.svg']
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(scope)
  await cache.addAll(resources.map(f=>new Request(new URL(f,scope),{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'&&e.request.url.startsWith(scope)){
    const url=new URL(e.request.url)
    if(url.pathname===new URL(scope).pathname)url.pathname+='index.html'
    e.respondWith(caches.open(scope).then(async cache=>await cache.match(url,{ignoreSearch:true})||fetch(e.request)))
  }
})
