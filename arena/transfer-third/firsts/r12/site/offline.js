// 每個安裝目錄各自保存頁面與配圖，第二次造訪可離線啟動。
const store = 'weekend-meals:' + self.registration.scope;
const files = ['./','index.html','style.css','app.js','examples.js','draw.js','basket.svg','tomato.svg'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(store).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET' || !event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(store).then(async cache=>{
    const match=await cache.match(event.request,{ignoreSearch:true});
    return match || fetch(event.request);
  }));
});
