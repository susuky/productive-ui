import {execFileSync} from 'node:child_process';
import {chromium,launch,urls,input,artifacts,ready,nativeImport,nativeExport,nativeState,equal,write} from './common.mjs';
const profile=artifacts+'/offline-profile';
const ctx=await chromium.launchPersistentContext(profile,{...launch,viewport:{width:1440,height:1000}});
let result;
try{
 const p=ctx.pages()[0];await ready(p,urls.after);await nativeImport(p);await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);await p.waitForFunction(()=>document.querySelector('#connection').textContent==='Available offline');
 const state=await nativeExport(p,'offline-warm-complete-native.json');
 const cached=await p.evaluate(async()=>{const keys=await caches.keys();return Promise.all(keys.map(async k=>({cache:k,urls:(await (await caches.open(k)).keys()).map(r=>r.url)})));});
 const pids=execFileSync('ps',['-eo','pid,ppid,args'],{encoding:'utf8'}).split('\n').filter(l=>l.includes('--user-data-dir='+profile));
 await (await ctx.newCDPSession(p)).send('Network.clearBrowserCache');
 result={url:urls.after,completeEqual:equal(state,input),navigatorOnline:await p.evaluate(()=>navigator.onLine),cached,pids,normalHttpCacheCleared:true};
}finally{await ctx.close();}
result.browserClosed=true;result.remainingProfileProcesses=execFileSync('ps',['-eo','pid,ppid,args'],{encoding:'utf8'}).split('\n').filter(l=>l.includes('--user-data-dir='+profile));write('offline-warm.json',result);console.log(JSON.stringify(result));
