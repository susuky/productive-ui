const cacheId='productive-ui-label-sheet-v1';
const assets=['./','index.html','app.css','model.js','app.js','field-kit.csv','../../assets/fonts/manrope-latin.woff2'].map(s=>new URL(s,self.location.href).href);
self.addEventListener('install',e=>{e.waitUntil(caches.open(cacheId).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);url.search='';url.hash='';
  if(!assets.includes(url.href))return;
  e.respondWith((async()=>{const c=await caches.open(cacheId);try{const r=await fetch(e.request);if(r.ok)await c.put(url.href,r.clone());return r;}catch{return await c.match(url.href)||Response.error();}})());
});
