const scope=self.registration.scope;
const assets=['./','index.html','app.js','style.css','samples.js','pot.svg','board.svg',
  'basket.svg','chicken-rice.svg','egg-rice.svg','mushroom-omelet.svg','tofu-soup.svg','pan.svg'];
const urls=assets.map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(scope).then(cache=>cache.addAll(urls)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.search='';
  if(!urls.includes(url.href)) return;
  event.respondWith(caches.open(scope).then(cache=>cache.match(url.href)).then(file=>file || fetch(event.request)));
});
