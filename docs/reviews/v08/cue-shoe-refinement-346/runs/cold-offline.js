const h=state.test;
const ports=[26780,26781,26782,26783];
const net=await import('node:net');
async function portOpen(port){return await new Promise(resolve=>{const s=net.createConnection({host:'127.0.0.1',port});s.once('connect',()=>{s.destroy();resolve(true)});s.once('error',()=>resolve(false));s.setTimeout(500,()=>{s.destroy();resolve(false)});});}
const before={};
for(const kind of ['cue','shoe']){
 const p=state.pages[kind];await p.reload({waitUntil:'networkidle'});
 await p.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.includes('release=r346-final'));
 const registration=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return {active:r.active?.scriptURL,state:r.active?.state,controller:navigator.serviceWorker.controller?.scriptURL,cacheNames:await caches.keys()};});
 h.write(kind+'-pre-cold-service-worker',registration);
 before[kind]=await h.native(kind,kind+'-pre-cold-native');
 await capture(kind,kind+'-pre-cold-visible');
}
const closedPids=Object.values(state.browsers).map(x=>x.p.pid).concat(Object.values(state.servers).map(x=>x.pid));
for(const kind of ['cue','shoe'])await stopChrome(kind);
await stopServers();
const shutdown={closedPids,pidsGone:closedPids.map(pid=>{try{process.kill(pid,0);return {pid,gone:false}}catch{return {pid,gone:true}}}),ports:await Promise.all(ports.map(async port=>({port,open:await portOpen(port)})))};
h.assert.ok(shutdown.pidsGone.every(p=>p.gone));h.assert.ok(shutdown.ports.every(p=>!p.open));h.write('full-browser-server-shutdown-before-cold',shutdown);
for(const kind of ['cue','shoe']){
 const p=await startChrome(kind,'main',true),context=state.contexts[kind],port=kind==='cue'?26780:26781;
 await p.setViewportSize({width:390,height:844});
 const cdp=await context.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 const preNavigation={url:p.url(),serverListening:await portOpen(port),offlineConfigured:true,httpCacheDisabled:true,beforeNavigationOnline:await p.evaluate(()=>navigator.onLine)};h.assert.equal(preNavigation.url,'about:blank');h.assert.equal(preNavigation.beforeNavigationOnline,false);h.assert.equal(preNavigation.serverListening,false);
 const response=await p.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
 const first={...preNavigation,status:response.status(),fromServiceWorker:response.fromServiceWorker(),online:await p.evaluate(()=>navigator.onLine),controller:await p.evaluate(()=>navigator.serviceWorker.controller?.scriptURL)};
 h.assert.equal(first.status,200);h.assert.equal(first.fromServiceWorker,true);h.assert.equal(first.online,false);
 const html=await response.body();h.assert.ok(html.equals(fs.readFileSync(path.join(doc,kind,'source/index.html'))));
 const loadedAssets=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(async n=>{const url=n.src||n.href,r=await fetch(url);return {url,text:await r.text()}})));
 for(const asset of loadedAssets){const filename=new URL(asset.url).pathname.split('/').pop(),actual=Buffer.from(asset.text,'utf8');h.assert.ok(actual.equals(fs.readFileSync(path.join(doc,kind,'source',filename))));fs.writeFileSync(path.join(ev,kind+'-cold-loaded-'+filename),actual);}
 await capture(kind,kind+'-cold-first-navigation-offline');
 const restored=await h.native(kind,kind+'-cold-first-native');h.assert.deepEqual(restored,before[kind]);h.assert.ok(fs.readFileSync(path.join(ev,kind+'-pre-cold-native.json')).equals(fs.readFileSync(path.join(ev,kind+'-cold-first-native.json'))));
 await cdp.send('Network.setBypassServiceWorker',{bypass:true});
 const networkProbe=await p.evaluate(async()=>{try{const r=await fetch('./offline-network-probe',{cache:'no-store'});return {networkSucceeded:true,status:r.status}}catch(e){return {networkSucceeded:false,error:String(e)}}});
 await cdp.send('Network.setBypassServiceWorker',{bypass:false});await cdp.detach();h.assert.equal(networkProbe.networkSucceeded,false);
 h.write(kind+'-cold-first-navigation-proof',{...first,fullNativeValuesEqual:true,fullNativeFileBytesEqual:true,sourceHTMLBytesEqual:true,networkProbe});
}
await h.newCueTask(h.inputs.cue.offlineTask);
const cue=await h.native('cue','cue-cold-offline-new-work');
const offlineTask=cue.shows.find(s=>s.id===state.workIds.cueShow).tasks.find(t=>t.title===h.inputs.cue.offlineTask.title);h.assert.ok(offlineTask);for(const[k,v]of Object.entries(h.inputs.cue.offlineTask))h.assert.deepEqual(offlineTask[k],v);
state.workIds.cueOfflineTask=offlineTask.id;
const shoeBefore=before.shoe.records.find(r=>r.id===state.workIds.shoe);
const offlineNotes=shoeBefore.notes+'\n離線交班：代取人已核對鞋墊、防塵袋與藍色夾子，原始照片隨單完整保留。';
await h.editNotes('shoe',offlineNotes);
const shoe=await h.native('shoe','shoe-cold-offline-new-work');h.assert.equal(shoe.records.find(r=>r.id===state.workIds.shoe).notes,offlineNotes);
const sp=state.pages.shoe;await sp.setViewportSize({width:1440,height:1000});await sp.locator('[data-filter=all]').click();
const seed=JSON.parse(fs.readFileSync(path.join(doc,'shoe/inputs/native-work.json'),'utf8'));
const photos=[];for(const r of seed.records){await sp.locator('[data-record="'+r.id+'"]').click();for(let i=0;i<r.photos.length;i++){const photo=r.photos[i];await sp.locator('[data-photo="'+i+'"]').click();const file=await uiDownload('shoe',()=>sp.locator('#photo-download').click(),'offline-original-'+r.id+'-'+photo.name);const bytes=fs.readFileSync(file),original=fs.readFileSync(path.join(doc,'shoe/original-inputs',photo.name));h.assert.ok(bytes.equals(original));photos.push({record:r.id,name:photo.name,bytes:bytes.length,completeOriginalBytesEqual:true});await sp.locator('#photo-close').click();}}
await sp.locator('[data-record="'+state.workIds.shoe+'"]').click();
h.write('cold-offline-original-photos',photos);
for(const kind of ['cue','shoe']){await h.native(kind,kind+'-cold-offline-complete');await capture(kind,kind+'-cold-offline-work-complete');}
h.write('cold-offline-work-identities',state.workIds);
for(const kind of ['cue','shoe'])await stopChrome(kind);
await startServer('cue');await startServer('shoe');
return {shutdown,offlineSaved:{cueTask:offlineTask.id,shoe:state.workIds.shoe},originalPhotoDownloads:photos};
