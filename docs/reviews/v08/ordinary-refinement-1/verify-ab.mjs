import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const root='docs/reviews/v08/ordinary-refinement-1';
await fs.mkdir(root,{recursive:true});
const browser=await chromium.launch({headless:true});
const observations=[],errors=[];
const base='http://127.0.0.1:5840/studies/current-input/';
const rect=async(p,s)=>p.locator(s).first().evaluate(e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right,font:getComputedStyle(e).fontSize,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight}});
const shot=async(p,n)=>{await p.screenshot({path:root+'/'+n+'.png'});return n+'.png'};
const twice=async p=>p.evaluate(()=>{const es=[...document.querySelectorAll('body, body *')],ss=es.map(e=>parseFloat(getComputedStyle(e).fontSize));es.forEach((e,i)=>{if(Number.isFinite(ss[i]))e.style.fontSize=ss[i]*2+'px'})});
for(const product of ['new-product','existing-product'])for(const phase of ['before','after'])for(const [w,h]of [[1440,900],[390,664],[320,568]]){
 const c=await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block',acceptDownloads:true});
 const p=await c.newPage();p.on('pageerror',e=>errors.push({product,phase,w,error:String(e)}));
 await p.goto(base+product+'/'+(phase==='after'?'refinement-1/':'')+'app/',{waitUntil:'networkidle'});
 await p.evaluate(()=>document.fonts.ready);
 const r={product,phase,viewport:[w,h],entry:await shot(p,product+'-'+phase+'-'+w+'-entry'),width:await p.evaluate(()=>document.documentElement.scrollWidth)};
 if(product==='new-product'){
  r.removeExamplesVisible=await p.locator('#removeExamples').isVisible();
  await p.locator('#favoriteNotes').click();await p.locator('#searchNotes').fill('查無此風味');
  r.clearButtons=await p.getByRole('button',{name:'清除篩選',exact:true}).count();
  r.visibleClearButtons=await p.getByRole('button',{name:'清除篩選',exact:true}).evaluateAll(es=>es.filter(e=>e.getClientRects().length).length);
  r.empty=await shot(p,product+'-'+phase+'-'+w+'-empty');
  await p.locator('[data-reset]').click();
  r.afterClear={view:await p.locator('#allNotes').getAttribute('aria-pressed'),rows:await p.locator('[data-open]').count(),q:await p.locator('#searchNotes').inputValue()};
  await p.locator('#allNotes').click();
  if(w<920){await p.locator('[data-open="sample-gotiti"]').click();r.recipeBeforeText=await rect(p,'.recipe-stats');r.detail=await shot(p,product+'-'+phase+'-'+w+'-detail');await p.locator('[data-back]').click();}
  await twice(p);r.text200=await shot(p,product+'-'+phase+'-'+w+'-text200');
  r.textWidth=await p.evaluate(()=>document.documentElement.scrollWidth);r.sort=await rect(p,'#sortNotes');r.method=await rect(p,'#methodFilter');
 }else{
  r.visibleRows=await p.locator('.release-row').evaluateAll(es=>es.filter(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}).length);
  await twice(p);
  r.text200=await shot(p,product+'-'+phase+'-'+w+'-text200');r.textWidth=await p.evaluate(()=>document.documentElement.scrollWidth);
  r.filters=await p.locator('.filter').evaluateAll(es=>es.map(e=>{let r=e.getBoundingClientRect();return {text:e.textContent,x:r.x,right:r.right,y:r.y,bottom:r.bottom}}));
  r.header=await rect(p,'.app-header');r.export=await rect(p,'#export');r.title=await rect(p,'h1');
 }
 observations.push(r);await c.close();
}
for(const phase of ['before','after']){
 const c=await browser.newContext({viewport:{width:390,height:400},serviceWorkers:'block',acceptDownloads:true});const p=await c.newPage();
 await p.goto(base+'new-product/'+(phase==='after'?'refinement-1/':'')+'app/',{waitUntil:'networkidle'});
 await p.locator('#newNote').click();await p.locator('[name=bean]').fill('週六的烏龍調');
 await p.locator('[name=notes]').fill('自己的咖啡筆記保留。');
 const r={product:'new-product',phase,scenario:'short-form',body:await rect(p,'.form-body'),save:await rect(p,'#saveNote'),image:await shot(p,'coffee-'+phase+'-short-form')};
 await p.locator('#saveNote').click();
 await p.locator('[data-back]').click();
 if(phase==='before')await p.locator('#dataMenu summary').click();
 await p.locator('#removeExamples').click();await p.locator('#confirmRemove').click();
 r.savedNotes=await p.evaluate(()=>JSON.parse(localStorage.getItem('aftertaste.notes.v1')).map(n=>({bean:n.bean,sample:n.sample})));
 await p.reload();r.afterReload=await p.locator('[data-open]').count();observations.push(r);await c.close();
}
const c=await browser.newContext({viewport:{width:390,height:664},serviceWorkers:'block',acceptDownloads:true}),p=await c.newPage();
p.on('pageerror',e=>errors.push({product:'queue-flows',error:String(e)}));
await p.goto(base+'existing-product/refinement-1/app/',{waitUntil:'networkidle'});
await p.locator('[data-owner-id="REL-108"]').selectOption('Mina');await p.reload();
const flow={product:'existing-product',phase:'after',scenario:'actual-assign-draft-archive-undo-export'};
flow.inlineSaved=await p.locator('[data-owner-id="REL-108"]').inputValue();
await p.locator('[data-id="REL-108"]').click();await p.locator('#owner').selectOption('Alex');
flow.draftState=await p.locator('#save-state').textContent();await p.locator('#back').click();await p.reload();await p.locator('[data-id="REL-108"]').click();
flow.draftAfterReload=await p.locator('#owner').inputValue();flow.storageBeforeSave=await p.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-108').owner);
await p.locator('#save').click();flow.afterSave=await p.locator('#save-state').textContent();
await p.locator('#archive').click();flow.archived=await p.locator('[data-id="REL-108"]').count();flow.notice=await rect(p,'#notification');flow.noticeImage=await shot(p,'queue-after-archive-undo');
await p.locator('#undo').click();flow.undo=await p.locator('[data-id="REL-108"]').count();
const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#export').click()]);await download.saveAs(root+'/queue-after-export.csv');
flow.exportMessage=await p.locator('#notification').textContent();observations.push(flow);await c.close();
await browser.close();
const result={createdAt:new Date().toISOString(),method:'Matched fresh browser contexts and same data, viewport and actions. Text-only stress doubles every initially computed font size; it is not native page zoom.',observations,errors};
await fs.writeFile(root+'/observations.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
