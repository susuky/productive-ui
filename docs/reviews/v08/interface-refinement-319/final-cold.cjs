const before=[];
for(const k of Object.keys(specs)){
 const row=await observeUpgrade(k,'final-before-cold');before.push(row);
 fs.writeFileSync(path.join(E,'cache-final-before-cold.json'),JSON.stringify(before,null,2));
 console.log(JSON.stringify({stage:'final-before-cold',product:k,current:row.allLoadedSourcesCurrent,native:row.native.filePath}));
}
fs.writeFileSync(path.join(E,'cache-requests-final.json'),JSON.stringify(upgradeRequests,null,2));
const closedChrome=await closeChrome();
await new Promise(resolve=>{upgradeServer.close(resolve);upgradeServer.closeAllConnections?.();});
const closedServers=await stopServers();
const net=require('net'),portProbe=port=>new Promise(resolve=>{const s=net.connect({host:'127.0.0.1',port});s.setTimeout(1500);s.once('connect',()=>{s.destroy();resolve({port,open:true});});s.once('error',error=>resolve({port,open:false,error:error.code}));s.once('timeout',()=>{s.destroy();resolve({port,open:false,error:'timeout'});});});
const ports=[];for(let port=26340;port<=26344;port++)ports.push(await portProbe(port));
let oldChromePresent=true;try{process.kill(closedChrome.pid,0);}catch{oldChromePresent=false;}
fs.writeFileSync(path.join(E,'whole-close-before-cold.json'),JSON.stringify({closedChrome,closedServers,ports,oldChromePresent},null,2));
if(ports.some(x=>x.open)||oldChromePresent)throw Error('Owned process remains before cold launch');
const restarted=await startChrome('cache-upgrade',true);globalThis.devMode=false;
const rawBeforeFirstNavigation=await page.evaluate(()=>({url:location.href,onLine:navigator.onLine}));
const after=[];
for(const k of Object.keys(specs)){
 page=await context.newPage();pages[k]=page;await page.setViewportSize({width:1440,height:1000});
 const first=await page.goto('http://127.0.0.1:26344'+specs[k].route,{waitUntil:'networkidle'});
 const firstNavigation={status:first.status(),fromServiceWorker:first.fromServiceWorker(),raw:await page.evaluate(()=>({url:location.href,onLine:navigator.onLine}))};
 const bypass=await context.newCDPSession(page);await bypass.send('Network.enable');await bypass.send('Network.setBypassServiceWorker',{bypass:true});await bypass.send('Network.setCacheDisabled',{cacheDisabled:true});
 const noStore=await page.evaluate(async()=>{try{const r=await fetch('/cold-no-store-'+Date.now()+'-'+Math.random(),{cache:'no-store'});return{failed:false,status:r.status()};}catch(error){return{failed:true,name:error.name,message:error.message};}});
 await bypass.send('Network.setBypassServiceWorker',{bypass:false});await bypass.send('Network.setCacheDisabled',{cacheDisabled:false});await bypass.detach();
 const observed=await observeUpgrade(k,'whole-cold-final');
 const a=JSON.parse(fs.readFileSync(before.find(x=>x.product===k).native.filePath)),b=JSON.parse(fs.readFileSync(observed.native.filePath));
 const allDifferences=diffValues(a,b),businessDifferences=allDifferences.filter(x=>x.path!='/exportedAt');
 const row={...observed,firstNavigation,noStore,allDifferences,businessDifferences};after.push(row);
 fs.writeFileSync(path.join(E,'whole-cold-final.json'),JSON.stringify({restarted,rawBeforeFirstNavigation,products:after},null,2));
 console.log(JSON.stringify({stage:'whole-cold-final',product:k,current:row.allLoadedSourcesCurrent,fromSW:firstNavigation.fromServiceWorker,noStoreFailed:noStore.failed,differences:businessDifferences.length,native:row.native.filePath}));
}
const finalChrome=await closeChrome(),finalPorts=[];for(let port=26340;port<=26344;port++)finalPorts.push(await portProbe(port));
fs.writeFileSync(path.join(E,'whole-cold-cleanup.json'),JSON.stringify({closedChrome,closedServers,restarted,finalChrome,finalPorts},null,2));
return{products:after.map(x=>({product:x.product,current:x.allLoadedSourcesCurrent,noStoreFailed:x.noStore.failed,businessDifferences:x.businessDifferences})),finalChrome,finalPorts};
