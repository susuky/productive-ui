const CACHE='court-score-v2';
const FILES=['./','index.html','score.js','score.css','match.json','practice.json','club.svg','UbuntuSans.ttf'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('court-score-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope))event.respondWith(caches.match(event.request,{ignoreSearch:event.request.mode==='navigate'}).then(hit=>hit||fetch(event.request)))});
