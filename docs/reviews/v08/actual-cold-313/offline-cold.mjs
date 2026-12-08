import {connect,capture,note,fs,evidence} from './review-lib.mjs';
const {context,page}=await connect();const before=context.pages().map(p=>p.url());
await context.setOffline(true);
const offlineBefore=await page.evaluate(()=>navigator.onLine);
await page.setViewportSize({width:1440,height:900});
let navigationError=null;
try{await page.goto('http://127.0.0.1:26260/#/overview',{waitUntil:'domcontentloaded'});}catch(e){navigationError=e.message;}
await capture(page,'26-whole-cold-first-navigation');
const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setBypassServiceWorker',{bypass:true});
const probe=await page.evaluate(async()=>{try{const r=await fetch('/v1/config?cold313=1',{cache:'no-store'});return{resolved:true,status:r.status};}catch(e){return{resolved:false,name:e.name,message:e.message};}});
await cdp.send('Network.setBypassServiceWorker',{bypass:false});
note('26-offline-proof',{before,offlineBefore,navigationError,after:await page.evaluate(()=>({online:navigator.onLine,serviceWorkerControlled:!!navigator.serviceWorker.controller})),noStoreSWBypass:probe});
await page.getByRole('button',{name:'Continue workout',exact:true}).click();
note('27-offline-original-values',{set2:await page.getByRole('textbox',{name:'Set 2 Total weight kg',exact:true}).first().inputValue(),online:await page.evaluate(()=>navigator.onLine)});
await page.getByRole('button',{name:'Workout notes',exact:true}).click();
const noteValue=await page.locator('textarea[name=note]').inputValue();note('27-offline-full-note',{text:noteValue});
await page.locator('textarea[name=note]').press('Control+End');await capture(page,'27-offline-note-end');
await page.getByRole('button',{name:'Close',exact:true}).last().click();
fs.mkdirSync(evidence+'/offline-downloads',{recursive:true});const downloads=[];
for(const [session,name] of [['Upper B — the stable bench setup','bench-setup-avery.png'],['Cold205 — low-bar squat progression','squat-setup-205.png'],['Mixed C — travel gym, different plates','hotel-carry-route-avery.png']]){
 await page.getByRole('button',{name:'Back to list',exact:true}).click();await page.getByText(session,{exact:true}).click();
 await page.getByRole('button',{name:'Workout attachments · 1',exact:true}).click();
 const p=page.waitForEvent('download');await page.getByRole('button',{name:'Download original '+name,exact:true}).click();const d=await p;
 const dest=evidence+'/offline-downloads/'+name;await d.saveAs(dest);const f=await context.newPage();await f.goto('file://'+dest);await f.locator('img').waitFor();downloads.push({name,bytes:fs.statSync(dest).size,failure:await d.failure(),opened:await f.locator('img').evaluate(e=>({complete:e.complete,width:e.naturalWidth,height:e.naturalHeight}))});await f.screenshot({path:evidence+'/28-offline-opened-'+name});await f.close();
 await page.getByRole('button',{name:'Close',exact:true}).last().click();
}
note('28-offline-original-downloads',downloads);
process.exit(0);
