const {isDeepStrictEqual:eq}=await import('node:util');
const results=[];
for(const name of ['restore1v5']){
 const p=await launch(name,name==='restore1v5'?{width:1440,height:1000}:{width:390,height:844},name==='mobile',true);
 const beforeNavigation=await p.evaluate(()=>({url:location.href,online:navigator.onLine}));
 const response=await p.goto('http://127.0.0.1:26907/',{waitUntil:'networkidle'});
 const state=await p.evaluate(()=>({online:navigator.onLine,controller:navigator.serviceWorker.controller?.scriptURL,viewport:{width:innerWidth,height:innerHeight},caches:[]}));
 state.caches=await p.evaluate(()=>caches.keys());
 await capture(p,'v5-true-cold-first-'+name);
 const assets=[];
 for(const file of ['index.html','app.js','style.css','workspace.js','handoff.js']){
  const text=await p.evaluate(file=>fetch('./'+file).then(r=>r.text()),file);
  assets.push({file,fullSourceEqual:text===fs.readFileSync(PRIV+'/working/final-source/'+file,'utf8')});
 }
 await p.getByRole('button',{name:'工作室資料',exact:true}).click();
 const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'匯出完整工作室',exact:true}).click()]);
 await download.saveAs(EV+'/v5-cold-'+name+'-full-native.json');
 await p.getByRole('button',{name:'關閉',exact:true}).click();
 const before=JSON.parse(fs.readFileSync(EV+'/v5-pre-cold-'+name+'-native.json','utf8')),after=JSON.parse(fs.readFileSync(EV+'/v5-cold-'+name+'-full-native.json','utf8'));
 const cdp=await contexts[name].newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Network.setBypassServiceWorker',{bypass:true});
 const uncached=await p.evaluate(async()=>{try{const r=await fetch('/__uncached_351_transport_probe__',{cache:'no-store'});return {failed:false,status:r.status}}catch(e){return {failed:true,error:String(e)}}});
 await cdp.send('Network.setBypassServiceWorker',{bypass:false});await cdp.send('Network.setCacheDisabled',{cacheDisabled:false});await cdp.detach();
 results.push({name,beforeNavigation,navigation:{status:response.status(),serviceWorker:response.fromServiceWorker()},state,assets,entireNativeEqual:eq(before,after),orders:after.state.orders.length,drafts:Object.keys(after.state.drafts).length,history:after.state.history.length,files:after.files.length,uncached});
}
write('v5-true-cold-offline-complete-native-results.json',results);
return results;
