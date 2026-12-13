const root=self.registration.scope
const assets=['index.html','core.js','app.js','style.css'].map(file=>new URL(file,root).href)
const name='Stackline '+root
self.addEventListener('install',e=>e.waitUntil(
  caches.open(name).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())
))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  url.search=''
  const key=url.href===root?assets[0]:url.href
  if(e.request.method==='GET'&&assets.includes(key)){
    e.respondWith(caches.open(name).then(cache=>cache.match(key)).then(res=>res||fetch(e.request)))
  }
})
