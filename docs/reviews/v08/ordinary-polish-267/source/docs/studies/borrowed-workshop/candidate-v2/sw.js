const CACHE='borrow-room-refinement256-candidate-v2-polish267';
const ROOT=new URL('./',self.location.href);
const FILES=['./','./index.html','./style.css','./app.js','../brand/design-system.css','../fixture.json'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||Response.error())))});
