const name='weekend-meals-'+self.registration.scope
const local=['./','./index.html','./style.css','./samples.js','./art.js','./app.js','./market.svg','./pan.svg']
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(name).then(cache=>cache.addAll(local)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  event.respondWith(fetch(event.request).catch(()=>caches.open(name).then(cache=>cache.match(event.request,{ignoreSearch:true}))))
})