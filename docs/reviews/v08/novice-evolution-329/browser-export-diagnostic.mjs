
process.env.DEBUG='pw:browser';
const {chromium}=await import('playwright');
const fs=await import('node:fs/promises');
const root='/home/nvidia/ping/productive-ui';
const ev=root+'/evidence/v08/novice-evolution-329';
let context;
try{
 context=await chromium.launchPersistentContext(root+'/.artifacts/novice-evolution-329/main-profile',{executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox'],acceptDownloads:true,viewport:{width:1440,height:1000}});
 const p=context.pages()[0];await p.goto('http://127.0.0.1:26561/');
 const state=await p.evaluate(()=>new Promise((ok,no)=>{let r=indexedDB.open('silver-room-317',1);r.onsuccess=()=>{let q=r.result.transaction('work').objectStore('work').get('state');q.onsuccess=()=>{r.result.close();ok(q.result)}};r.onerror=()=>no(r.error)}));
 await fs.writeFile(ev+'/chrome152-preexport-native-state.json',JSON.stringify(state,null,2));
 console.log(JSON.stringify({version:context.browser().version(),pending:state.drafts.new.customer,originals:state.drafts.new.rolls[0].fileIds.length}));
 await p.getByRole('button',{name:'資料',exact:true}).click();const waiting=p.waitForEvent('download');await p.getByRole('button',{name:'匯出完整工作室'}).click();const download=await waiting;await download.saveAs(ev+'/downloads/chrome152-export-diagnostic.json');
 console.log('Native download completed');
}catch(error){console.error('OBSERVED_EXPORT_ERROR '+error.stack)}
finally{if(context)await context.close().catch(()=>{})}
