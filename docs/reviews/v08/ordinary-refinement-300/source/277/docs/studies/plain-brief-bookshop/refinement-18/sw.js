const CACHE='bookshop-refinement-18-v233-246-polish267-drafts-refresh275-work277-refinement284b-refinement300a';
const FILES=['./','./index.html','./app.js?v=233','./owner-config.js','./evolution.css?v=233','../refinement-3/catalog.js','../refinement-3/styles.css','../refinement-3/refinement.css','../refinement-3/display.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)));});
