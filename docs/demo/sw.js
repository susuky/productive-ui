const CACHE='stillwork-refinement276-final-refinement284g';
const ASSETS=['document-editor.js?v=276','refinement-276.css?v=284-final','refinement-214.css','./','./index.html','./demo.js?v=284-final','./evolution.css?v=214','demo.css','finish.css?v=35','v08.css?v=35','experience.css?v=75','stillwork-mark.svg','../assets/fonts/manrope-latin.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r}).catch(async()=>{const c=await caches.open(CACHE);return await c.match(e.request)||e.request.mode==='navigate'&&await c.match('./index.html')}));});
