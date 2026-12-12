const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const base=process.argv[2],out='evidence/',src='site/productive-ui/studies/frame-studio/';
const log={start:new Date(),base,checks:[],errors:[]};
function record(message,data){console.log(message,JSON.stringify(data));log.checks.push({message,data})}
async function get(p,s,name){
 const [d]=await Promise.all([p.waitForEvent('download'),p.click(s)]);
 await d.saveAs(out+name);
 return d.suggestedFilename();
}
async function merge(p,name){
 await p.click('#data-open');
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.click('#import-open')]);
 await chooser.setFiles(out+name);await p.waitForSelector('#confirm-action');
 record('Import preview',await p.innerText('#confirm-description'));
 await p.click('#confirm-action');await p.waitForSelector('#data-dialog',{state:'hidden'});
}
async function widthCheck(p,mode){
 const dimensions=await p.evaluate(()=>[window.innerWidth,document.documentElement.scrollWidth]);
 record(mode,dimensions);assert.equal(dimensions[0],dimensions[1]);
}
(async()=>{
 const browser=await chromium.launch({headless:true});log.browser=browser.version();
 const open=async(width=1366,options={})=>{
   const p=await browser.newPage({viewport:{width,height:844},timezoneId:'Asia/Taipei',locale:'en-US',...options});
   p.setDefaultTimeout(5000);p.on('pageerror',e=>log.errors.push(e.message));return p
 };
 try{
   const nojs=await open(390,{javaScriptEnabled:false});
   const resp=await nojs.goto(base);assert.equal(resp.status(),200);
   const raw=await nojs.innerText('body');fs.writeFileSync(out+'after-off.txt',raw);
   assert(raw.includes('1,134')&&raw.includes('1,230')&&raw.includes('Editable job JSON'));
   assert.equal(await nojs.getAttribute('link[rel=canonical]','href'),'https://susuky.github.io/productive-ui/studies/frame-studio/');
   assert.equal(JSON.parse(await nojs.textContent('script[type="application/ld+json"]')).name,'留白 Frame Studio');
   record('No JS job archive',await get(nojs,'.file-links a[download]','sample.json'));
   await nojs.click('.file-links a:not([download])');await nojs.waitForSelector('.total');
   assert.equal(await nojs.innerText('.total'),'NT$ 1,134');await widthCheck(nojs,'No JS sample quote');
   assert.equal(await nojs.getAttribute('.quote-art img','src'),JSON.parse(fs.readFileSync(out+'sample.json')).records[0].photo.data);
   await nojs.click('aside a');assert(await nojs.isVisible('#quick'));
   await nojs.close();
   const p=await open();await p.goto(base);await p.waitForSelector('#quick-fields:enabled');
   await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
   await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
   await p.screenshot({path:out+'desktop.png',fullPage:true});
   await widthCheck(p,'Desktop calculator');
   assert.equal(await p.locator('#records button.record').count(),6);
   assert.equal(await p.innerText('#quick-total'),'NT$ 1,134');
   await p.selectOption('#quick-glass','low');assert.equal(await p.innerText('#quick-total'),'NT$ 1,230');
   await p.fill('#quick-w','0');assert(await p.isDisabled('#create-estimate'));assert.equal(await p.innerText('#quick-total'),'—');
   await p.fill('#quick-w','42');await p.fill('#quick-h','59.4');await p.selectOption('#quick-frame','aluminum');
   assert.equal(await p.innerText('#quick-total'),'NT$ 1,579');
   record('42 × 59.4 cm aluminum and low reflection',await p.innerText('#quick'));
   await p.click('#create-estimate');assert.equal(await p.inputValue('#width'),'42');assert.equal(await p.inputValue('#height'),'59.4');
   assert.equal(await p.inputValue('#frame'),'aluminum');assert.equal(await p.inputValue('#glass'),'low');
   await p.click('#quote-download');assert.equal(await p.innerText('#form-error'),'Enter an artwork title.');
   await p.fill('#title','Violet garden');await p.fill('#customer','Alex Lin');await p.fill('#due','2026-12-23');
   await p.fill('#notes','Keep the paper border.');await p.fill('#phone','Sample contact');
   const [photo]=await Promise.all([p.waitForEvent('filechooser'),p.click('#upload-photo')]);
   await photo.setFiles(src+'assets/botanical.svg');await p.waitForSelector('#photo-preview img');
   await p.reload();await p.waitForSelector('#title');
   assert.equal(await p.inputValue('#title'),'Violet garden');assert.equal(await p.innerText('#total'),'1,579');
   await p.click('#save-job');await p.waitForFunction(()=>document.querySelector('#save-job').textContent==='Saved');
   await p.click('.breakdown summary');
   await p.screenshot({path:out+'editor.png',fullPage:true});record('Recovered draft, saved and priced',await p.innerText('#estimate-lines'));
   record('Client quote',await get(p,'#quote-download','customer.html'));
   record('Single job',await get(p,'#export-job','single-job.json'));
   const archive=JSON.parse(fs.readFileSync(out+'single-job.json')); const job=archive.records[0];
   assert.equal(archive.records.length,1);assert.equal(archive.drafts.length,0);assert(!archive.settings);
   assert.equal(job.title,'Violet garden');assert.equal(job.photo.size,fs.statSync(src+'assets/botanical.svg').size);
   const q=await open(390);await q.goto(pathToFileURL(path.resolve(out+'customer.html')).href);
   await widthCheck(q,'Downloaded quote');assert.equal(await q.innerText('.total'),'NT$ 1,579');
   assert.equal(await q.getAttribute('.quote-art img','src'),job.photo.data);
   assert((await q.innerText('body')).includes('Alex Lin'));assert((await q.innerText('body')).includes('Keep the paper border.'));
   await get(q,'a.original-download','original.svg');
   assert.equal(fs.readFileSync(out+'original.svg','utf8'),fs.readFileSync(src+'assets/botanical.svg','utf8'));
   await q.pdf({path:out+'customer.pdf',format:'A4',printBackground:true});
   record('Original recovered and printed via Chromium',await q.innerText('table'));await q.close();
   await p.click('#new-job');await p.fill('#title','Another customer draft');await p.click('#data-open');
   await get(p,'#export-workspace','backup.json');const backup=JSON.parse(fs.readFileSync(out+'backup.json'));
   assert.equal(backup.records.length,7);assert.equal(backup.drafts.length,1);assert(backup.settings);
   record('Full workspace with original seeds',[backup.records.length,backup.drafts.length]);
   const m=await open(390,{hasTouch:true,isMobile:true});await m.goto(base);await m.waitForSelector('#quick-fields:enabled');
   await widthCheck(m,'Mobile calculator');await m.screenshot({path:out+'mobile.png',fullPage:true});
   await merge(m,'single-job.json');await m.waitForSelector('#title');
   assert.equal(await m.inputValue('#title'),job.title);assert.equal(await m.innerText('#total'),'1,579');
   assert.equal(await m.getAttribute('#photo-preview img','src'),job.photo.data);await widthCheck(m,'Mobile editor');
   await m.click('[data-material="wood:standard"]');assert.equal(await m.innerText('#total'),'1,501');
   await m.fill('#notes','Updated by recipient');await m.click('#save-job');
   await m.waitForFunction(()=>document.querySelector('#save-job').textContent==='Saved');
   await m.reload();await m.waitForSelector('#title');assert.equal(await m.inputValue('#notes'),'Updated by recipient');
   await m.screenshot({path:out+'mobile-editor.png',fullPage:true});
   await get(m,'#export-job','recipient.json');record('Edited job after reload',await m.innerText('#total'));
   await m.click('#next-stage');await m.waitForFunction(()=>document.querySelector('#status').value==='making');
   await m.click('#back-list');await m.fill('#search','Violet');assert.equal(await m.locator('.record').count(),1);
   await m.fill('#search','');await m.click('#change-view');
   await m.click('#language');await m.waitForSelector('html[lang="zh-Hant"] #quick-fields:enabled');
   assert.equal(await m.innerText('h1:first-child').catch(()=>''),'裱框價格試算');
   await m.screenshot({path:out+'mobile-zh.png',fullPage:true});
   await merge(m,'sample.json');await m.waitForSelector('#title');
   assert.equal(await m.inputValue('#title'),'山霧之間');assert.equal(await m.innerText('#total'),'1,134');
   await get(m,'#quote-download','sample-zh.html');assert(fs.readFileSync(out+'sample-zh.html','utf8').includes('裱框報價單'));
   await m.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await m.context().setOffline(true);await m.reload();
   await m.waitForSelector('#title');assert.equal(await m.innerText('#total'),'1,134');
   await m.click('#back-list');await m.click('#change-view');await m.click('.file-links a:not([download])');await m.waitForSelector('.total');
   record('Offline sample quote',await m.innerText('.total'));
   const b=await open(320);await b.goto(base);await b.waitForSelector('#quick-fields:enabled');
   await widthCheck(b,'Narrow calculator');await merge(b,'backup.json');await b.waitForSelector('#title');
   assert.equal(await b.inputValue('#title'),'Another customer draft');await widthCheck(b,'Narrow editor');
   await b.click('#back-list');await widthCheck(b,'Narrow list');assert.equal(await b.locator('button.record').count(),8);
   assert.deepEqual(log.errors,[]);log.passed=true;
 }catch(e){console.error(e);log.failure=e.stack;process.exitCode=1}
 finally{log.end=new Date();fs.writeFileSync(out+'replay.json',JSON.stringify(log,null,2));await browser.close()}
})()
