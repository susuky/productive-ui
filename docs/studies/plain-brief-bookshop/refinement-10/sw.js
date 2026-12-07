const CACHE='yebian-refinement-10-v2';
const FILES=['./','./index.html','./app.js','./owner-config.js','./evolution.css?v=132b','../refinement-3/catalog.js','../refinement-3/styles.css','../refinement-3/refinement.css','../refinement-3/display.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)));});
