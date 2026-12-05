import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const out='docs/reviews/v08/ordinary-refinement-2';
await fs.mkdir(out,{recursive:true});
const base='http://127.0.0.1:5840/studies/current-input/';
const browser=await chromium.launch({headless:true});
const result={createdAt:new Date().toISOString(),checks:[],observations:[],errors:[]};
const check=(name,pass,detail)=>result.checks.push({name,pass:!!pass,detail});
const shot=async(p,n)=>{await p.screenshot({path:out+'/'+n+'.png'});return n+'.png'};
const rect=async(p,s)=>p.locator(s).first().evaluate(e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right,font:getComputedStyle(e).fontSize}});
const twice=async p=>p.evaluate(()=>{const es=[...document.querySelectorAll('body,body *')],ss=es.map(e=>parseFloat(getComputedStyle(e).fontSize));es.forEach((e,i)=>{if(Number.isFinite(ss[i]))e.style.fontSize=ss[i]*2+'px'})});
const fresh=async(product,phase,size)=>{const c=await browser.newContext({viewport:{width:size[0],height:size[1]},serviceWorkers:'block',acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>result.errors.push(String(e)));await p.goto(base+product+'/refinement-'+phase+'/app/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);return {c,p}};
try{
for(const phase of [1,2])for(const size of [[1440,900],[390,664],[320,568]]){
 const {c,p}=await fresh('new-product',phase,size);
 const r={product:'coffee',phase,viewport:size,entry:await shot(p,'coffee-r'+phase+'-'+size[0]+'-entry')};
 await p.locator('#removeExamples').click();await p.locator('#confirmRemove').click();await twice(p);
 r.header=await rect(p,'.app-header');r.button=await rect(p,'#newNote');r.notice=await rect(p,'#appStatus');r.textWidth=await p.evaluate(()=>document.documentElement.scrollWidth);
 r.textImage=await shot(p,'coffee-r'+phase+'-'+size[0]+'-text200-notice');
 if(phase===2){check('Coffee '+size[0]+' text 200% notification follows header',r.header.bottom<=r.notice.y+.5&&r.button.bottom<=r.header.bottom+.5,r);check('Coffee '+size[0]+' text 200% no overflow',r.textWidth<=size[0],r.textWidth);}
 result.observations.push(r);await c.close();
}
for(const phase of [1,2])for(const size of [[1440,900],[390,664],[320,568]]){
 const {c,p}=await fresh('existing-product',phase,size);
 result.observations.push({product:'queue',phase,viewport:size,image:await shot(p,'queue-r'+phase+'-'+size[0]+'-entry'),visibleRows:await p.locator('.release-row').evaluateAll(es=>es.filter(e=>{let r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}).length)});
 await c.close();
}
for(const phase of [1,2]){
 const {c,p}=await fresh('existing-product',phase,[390,664]);
 await p.locator('[data-id="REL-106"]').click();await p.locator('#owner').selectOption('Nora');await p.locator('#back').click();
 const r={product:'queue',phase,scenario:'pending-owner-export',visibleOwner:await p.locator('[data-owner-id="REL-106"]').inputValue(),pendingLabel:await p.locator('.release-row').filter({has:p.locator('[data-owner-id="REL-106"]')}).locator('.owner-feedback').textContent(),image:await shot(p,'queue-r'+phase+'-pending-closed')};
 if(phase===1){
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#export').click()]);
  await dl.saveAs(out+'/queue-before-pending-export.csv');r.csv=await fs.readFile(out+'/queue-before-pending-export.csv','utf8');
 }else{
  check('Queue pending assignment visible after closing details',r.pendingLabel==='Unsaved',r);
  await p.reload();check('Queue pending assignment retained on reload',await p.locator('[data-owner-id="REL-106"]').inputValue()==='Nora');
  await p.locator('#export').click();r.exportDialog=await shot(p,'queue-r2-export-pending-dialog');
  check('Queue export presents exact pending change',(await p.locator('#export-pending').textContent()).includes('Mina → Nora'));
  await p.locator('#cancel-export').click();check('Cancel export preserves pending owner',await p.locator('[data-owner-id="REL-106"]').inputValue()==='Nora');
  await p.locator('#export').click();
  await p.evaluate(()=>{window.realSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='release-queue')throw new DOMException('Injected storage failure','QuotaExceededError');return window.realSetItem.call(this,k,v)}});
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#confirm-export').click();
  check('Failed export save keeps dialog and draft',await p.locator('#export-dialog').isVisible()&&(await p.locator('#export-error').textContent()).includes('Couldn’t save')&&await p.locator('[data-owner-id="REL-106"]').inputValue()==='Nora');
  check('Failed save does not download misleading CSV',downloads===0,downloads);
  r.failureImage=await shot(p,'queue-r2-export-save-failure');
  await p.evaluate(()=>Storage.prototype.setItem=window.realSetItem);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#confirm-export').click()]);await dl.saveAs(out+'/queue-after-pending-export.csv');r.csv=await fs.readFile(out+'/queue-after-pending-export.csv','utf8');
  check('CSV matches saved visible Nora',r.csv.split('\n').find(l=>l.startsWith('"REL-106"'))?.includes('"Nora"'),r.csv.split('\n').find(l=>l.startsWith('"REL-106"')));
  check('CSV carries notes',r.csv.includes('id,title,service,owner,status,notes')&&r.csv.includes('Refresh credentials before the next request.'));
  await p.reload();check('Exported assignment survives reload',await p.locator('[data-owner-id="REL-106"]').inputValue()==='Nora');
  check('Saved assignment clears pending marker',!(await p.locator('.owner-feedback').allTextContents()).includes('Unsaved'));
  await p.locator('[data-filter="blocked"]').click();
  const [filtered]=await Promise.all([p.waitForEvent('download'),p.locator('#export').click()]);await filtered.saveAs(out+'/queue-after-filtered-export.csv');
  const csv=await fs.readFile(out+'/queue-after-filtered-export.csv','utf8');
  check('CSV uses current filtered scope',csv.split('\n').length===4&&!csv.includes('REL-106'),csv);
  await p.locator('[data-id="REL-107"]').click();await p.locator('#owner').selectOption('Nora');await p.locator('#back').click();await p.locator('#export').click();
  await p.setViewportSize({width:390,height:400});r.shortDialog=await shot(p,'queue-r2-export-short');
  const exportRect=await rect(p,'#confirm-export');check('Short export Save control visible',exportRect.y>=0&&exportRect.bottom<=400,exportRect);
  await twice(p);r.enlargedDialog=await shot(p,'queue-r2-export-text200-short');
  await p.locator('#confirm-export').scrollIntoViewIfNeeded();const [shortDl]=await Promise.all([p.waitForEvent('download'),p.locator('#confirm-export').click()]);
  await shortDl.saveAs(out+'/queue-after-short-enlarged-export.csv');
  check('Enlarged short dialog export completes',true);
 }
 result.observations.push(r);await c.close();
}
} catch(e){result.errors.push(e.stack||String(e));process.exitCode=1}
finally{
 await browser.close();
 await fs.writeFile(out+'/observations.json',JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({checks:result.checks,observations:result.observations.map(({csv,...r})=>r),errors:result.errors},null,2));
 if(result.checks.some(x=>!x.pass)||result.errors.length)process.exitCode=1;
}
