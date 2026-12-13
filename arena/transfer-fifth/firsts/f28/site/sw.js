const cacheName='gapline-'+self.registration.scope
const files=['./','./index.html','./app.js','./style.css']
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 if(files.some(file=>new URL(file,self.registration.scope).href===event.request.url)){
  event.respondWith(fetch(event.request).catch(()=>caches.open(cacheName).then(c=>c.match(event.request))))
 }
})
