import {execFileSync} from 'node:child_process';
import net from 'node:net';
import {chromium,launch,urls,input,artifacts,nativeState,nativeExport,equal,write,screenshot} from './common.mjs';
const profile=artifacts+'/offline-profile';
const probe=await new Promise(resolve=>{const s=net.createConnection({host:'127.0.0.1',port:24404});s.on('connect',()=>{s.end();resolve(true)});s.on('error',()=>resolve(false));});
if(probe)throw new Error('Owned HTTP server must be stopped before offline browser launch');
const ctx=await chromium.launchPersistentContext(profile,{...launch,viewport:{width:1440,height:1000},offline:true});
let result={serverPort24404Listening:probe,offlineAtContextCreation:true};
try{
 const p=ctx.pages()[0];result.beforeFirstNavigation={url:p.url(),navigatorOnline:await p.evaluate(()=>navigator.onLine)};
 result.pids=execFileSync('ps',['-eo','pid,ppid,args'],{encoding:'utf8'}).split('\n').filter(l=>l.includes('--user-data-dir='+profile));
 await p.goto(urls.after);await p.waitForFunction(()=>document.querySelector('#quantity').value==='300');
 const start=await nativeExport(p,'offline-cold-initial-native.json');result.completeInitialEqual=equal(start,input);
 result.artworkChecks=[];
 for(const j of input.jobs){await p.locator('[data-job="'+j.id+'"]').click();await p.locator('#open-art').click();result.artworkChecks.push({id:j.id,decoded:await p.locator('#full-art').evaluate(e=>e.complete&&e.naturalWidth>0)});if(j.id==='MP-1042')await screenshot(p,'offline-cold-original-artwork');await p.keyboard.press('Escape');}
 await p.locator('[data-job="MP-1042"]').click();await p.locator('#compare').click();result.options=await p.locator('.quantity-option').allTextContents();await screenshot(p,'offline-cold-original-compare');await p.locator('[data-quantity="420"]').click();await p.locator('#save').click();
 result.saveMessage=await p.locator('#save-message').innerText();result.saved=await nativeExport(p,'offline-cold-saved-native.json');result.navigatorOnline=await p.evaluate(()=>navigator.onLine);await screenshot(p,'offline-cold-saved');
}finally{await ctx.close();}
result.firstColdBrowserClosed=true;
const reopened=await chromium.launchPersistentContext(profile,{...launch,viewport:{width:1440,height:1000},offline:true});
try{
 const p=reopened.pages()[0];result.beforeReopenNavigation={url:p.url(),navigatorOnline:await p.evaluate(()=>navigator.onLine)};
 result.reopenPids=execFileSync('ps',['-eo','pid,ppid,args'],{encoding:'utf8'}).split('\n').filter(l=>l.includes('--user-data-dir='+profile));
 await p.goto(urls.after);await p.waitForFunction(()=>document.querySelector('#quantity').value==='420');
 const expected=structuredClone(input);expected.jobs[0].quantity=420;
 const exported=await nativeExport(p,'offline-reopened-native.json');
 result.reopened={completeExpectedEqual:equal(exported,expected),quantity:await p.locator('#quantity').inputValue(),total:await p.locator('#total').innerText(),status:await p.locator('#save-message').innerText(),artDecoded:await p.locator('#artwork').evaluate(e=>e.complete&&e.naturalWidth>0),navigatorOnline:await p.evaluate(()=>navigator.onLine)};
 await screenshot(p,'offline-reopened-saved');
}finally{await reopened.close();}
delete result.saved;
result.allBrowsersClosed=true;result.remainingProfileProcesses=execFileSync('ps',['-eo','pid,ppid,args'],{encoding:'utf8'}).split('\n').filter(l=>l.includes('--user-data-dir='+profile));
result.passed=result.beforeFirstNavigation.url==='about:blank'&&!result.beforeFirstNavigation.navigatorOnline&&result.completeInitialEqual&&result.artworkChecks.every(a=>a.decoded)&&result.reopened.completeExpectedEqual&&!result.reopened.navigatorOnline&&result.remainingProfileProcesses.length===0;
write('offline-cold-result.json',result);console.log(JSON.stringify(result));
