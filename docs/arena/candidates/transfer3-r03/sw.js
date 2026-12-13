const scope=self.registration.scope
const cacheName='weekend-meals-'+scope
const files=['index.html','style.css','art.js','app.js','tomato.svg','香菇雞肉炊飯.json'].map(path=>new URL(path,scope).href)
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  url.search=''
  const key=url.href===scope?files[0]:url.href
  if(!files.includes(key))return
  event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(key))||fetch(event.request)))
})
