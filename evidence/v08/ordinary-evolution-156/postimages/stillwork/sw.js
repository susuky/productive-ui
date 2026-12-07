const CACHE='stillwork-refinement-49-v1';
const ASSETS=['./','./index.html','./demo.js?v=156','./evolution.css?v=156','../../../../demo/demo.css','../../../../demo/finish.css?v=35','../../../../demo/v08.css?v=35','../../../../demo/experience.css?v=75','../../../../demo/stillwork-mark.svg','../../../../assets/fonts/manrope-latin.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r}).catch(async()=>{const c=await caches.open(CACHE);return await c.match(e.request)||e.request.mode==='navigate'&&await c.match('./index.html')}));});
