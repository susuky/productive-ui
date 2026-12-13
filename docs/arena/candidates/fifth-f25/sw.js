const root = self.registration.scope
const cacheName = 'stackline-' + root
const assets = ['index.html','style.css','model.js','app.js','mark.svg','app.webmanifest'].map(file=>new URL(file,root).href)
self.addEventListener('install', event=>event.waitUntil((async()=>{
 const cache = await caches.open(cacheName)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate', event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event=>{
 const request = event.request
 if(request.method!=='GET')return
 const url=new URL(request.url)
 url.search=''
 const href=url.href===root?assets[0]:url.href
 if(assets.includes(href))event.respondWith(caches.open(cacheName).then(async cache=>await cache.match(href)||fetch(request)))
})
