import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, mkdtemp, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { auditInterface } from '../skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from '../skills/productive-ui/scripts/measure-workspace.mjs';
import { enlargeText, observeEnlargedText, restoreText } from '../skills/productive-ui/scripts/text-enlargement.mjs';

const root=path.resolve('docs'), key='scope.workspace.v1', checks=[], observations=[];
const evidence=process.env.SCOPE_EVIDENCE_DIR?path.resolve(process.env.SCOPE_EVIDENCE_DIR):null;
await mkdir('.artifacts',{recursive:true});
const temp=await mkdtemp(path.resolve('.artifacts/scope-check-'));
if(evidence)await mkdir(evidence,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{
  try{
    let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    if((await stat(file)).isDirectory())file=path.join(file,'index.html');
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(await readFile(file));
  }catch{res.writeHead(404).end('Not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/apps/scope/';
const browser=await chromium.launch({headless:true}), contexts=[];
let page,persistent;
const done=name=>{checks.push(name);console.log('PASS '+name);};
async function createPage(){
  const c=await browser.newContext({locale:'en-US',viewport:{width:1440,height:1000}});contexts.push(c);
  const p=await c.newPage();p.setDefaultTimeout(12000);await p.goto(url);return p;
}
const saved=p=>p.evaluate(k=>navigator.locks.request(k,()=>JSON.parse(localStorage.getItem(k))),key);
async function menuAction(p,action){
  if((await p.locator('#main-menu').getAttribute('open'))===null)await p.locator('#main-menu-trigger').click();
  await p.locator('#main-menu-items [data-action="'+action+'"]').click();
}
async function exportFile(p,name){
  const event=p.waitForEvent('download');await menuAction(p,'export');const dl=await event;
  const file=path.join(temp,name);await dl.saveAs(file);return{file,data:JSON.parse(await readFile(file,'utf8'))};
}
async function importFile(p,file){
  await p.locator('#import-file').setInputFiles(file);
  await p.locator('[data-action="confirm-import"]').click();
}
const value=(p,selector)=>p.locator(selector).inputValue();
const noOverflow=p=>p.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
async function capture(p,name){if(evidence)await p.screenshot({path:path.join(evidence,name+'.png'),fullPage:true});}

try{
  page=await createPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  assert(await page.getByRole('button',{name:'Create a proposal',exact:true}).isVisible());
  assert.equal(await page.locator('.deliverable').count(),0);
  await page.getByRole('button',{name:'Create a proposal',exact:true}).click();
  await page.locator('#proposal-title').fill('Northline studio launch — 工作範圍');
  await page.locator('#proposal-summary').fill('A small website with a clear, complete handoff.');
  await page.locator('.proposal-meta [data-p-field="clientName"]').fill('Northline Creative — seasonal launch');
  await page.locator('.proposal-meta [data-p-field="validUntil"]').fill('2027-02-28');
  await page.locator('[data-action="details"]').click();
  await page.locator('#dialog [data-p-field="authorName"]').fill('Independent Studio');
  await page.locator('#dialog [data-p-field="authorContact"]').fill('studio@example.test');
  await page.locator('#dialog [data-p-field="clientContact"]').fill('Alex · alex@example.test');
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await page.locator('#exclusions').fill('Hosting and photography.\nAdditional revisions quoted separately.');
  await page.locator('#terms').fill('50% to begin, 50% on handoff.\nFour weeks after content delivery.');
  await page.locator('[data-group-field="name"]').fill('Discovery & design');
  await page.getByRole('button',{name:'Add item',exact:true}).click();
  let row=page.locator('.deliverable').first();
  await row.locator('[data-item-field="name"]').fill('Page design');
  await row.locator('[data-item-field="description"]').fill('Three pages, two review rounds. 繁體中文內容。');
  await row.locator('[data-item-field="unitPrice"]').fill('19.99');
  for (const [qty, price] of [['0.5','10.00'], ['2.5','49.98'], ['2.49999','49.97']]) {
    await row.locator('[data-item-field="quantity"]').fill(qty);
    assert.equal(await row.locator('[data-line-amount]').textContent(),price);
    assert.equal(await page.locator('.grand-total').textContent(),'USD '+price);
  }
  await row.locator('[data-item-field="quantity"]').fill('3');
  await row.locator('[data-item-field="unitPrice"]').fill('19.95');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 59.85');
  await row.locator('[data-item-field="mode"]').selectOption('optional');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 0.00');
  await row.locator('[data-item-field="mode"]').selectOption('selected');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 59.85');
  done('Empty workspace → new proposal → named parties, dates, grouped work and decimal pricing');

  await page.locator('[data-action="add-group"]').click();
  await page.locator('[data-group-field="name"]').last().fill('Build & handoff');
  await page.locator('.scope-group').last().locator('[data-action="add-item"]').click();
  row=page.locator('.deliverable').last();
  await row.locator('[data-item-field="name"]').fill('Launch support');
  await row.locator('[data-item-field="unitPrice"]').fill('400');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 459.85');
  const beforeBad=await saved(page);
  await row.locator('[data-item-field="unitPrice"]').fill('-1');
  assert(await row.locator('.field-error').isVisible());
  assert.deepEqual(await saved(page),beforeBad);
  await row.locator('[data-item-field="unitPrice"]').fill('123.456');
  assert.match(await row.locator('.field-error').textContent(),/two decimal places/);
  assert.equal(await page.locator('.save-status').textContent(),'Price or quantity needs correction');
  const itemCount=await page.locator('.deliverable').count();
  await page.locator('.scope-group').last().locator('[data-action="add-item"]').click();
  assert.equal(await page.locator('.deliverable').count(),itemCount);
  assert.equal(await row.locator('[data-item-field="unitPrice"]').inputValue(),'123.456');
  assert(await row.locator('.field-error').isVisible());
  assert.deepEqual(await saved(page),beforeBad);
  await row.locator('[data-item-field="quantity"]').fill('2');
  assert.match(await row.locator('.field-error').textContent(),/two decimal places/);
  assert(await row.locator('.field-error').isVisible());
  await page.pdf({format:'A4',printBackground:true,path:evidence?path.join(evidence,'invalid-price-print.pdf'):undefined});
  assert.match(await page.locator('#client-proposal').textContent(),/Correct the highlighted value/);
  assert.equal(await page.locator('.paper-totals').count(),0);
  assert.equal(await row.locator('[data-item-field="unitPrice"]').inputValue(),'123.456');
  await row.locator('[data-item-field="quantity"]').fill('1');
  await row.locator('[data-item-field="unitPrice"]').fill('410');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 469.85');
  await row.locator('summary').click();await row.locator('[data-action="move-item"]').click();
  const initial=await saved(page),firstGroup=initial.proposals[0].groups[0].id;
  await page.locator('#move-destination').selectOption(firstGroup);
  await page.locator('[data-action="confirm-move"]').click();
  assert.equal(await page.locator('.scope-group').first().locator('.deliverable').count(),2);
  row=page.locator('.deliverable').last();await row.locator('summary').click();await row.locator('[data-action="item-up"]').click();
  assert.equal(await page.locator('.deliverable').first().locator('[data-item-field="name"]').inputValue(),'Launch support');
  await page.reload();
  assert.equal(await value(page,'#proposal-title'),'Northline studio launch — 工作範圍');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 469.85');
  done('Optional selection, invalid number recovery, regrouping, ordering and reload');

  await menuAction(page,'duplicate');
  const duplicated=await saved(page);assert.equal(duplicated.proposals.length,2);
  const originalId=duplicated.proposals[0].id,copyId=duplicated.selectedId;
  const copy=duplicated.proposals.find(p=>p.id===copyId);
  assert.equal(copy.clientName,'');assert.equal(copy.clientContact,'');
  assert.equal(duplicated.proposals[0].clientContact,'Alex · alex@example.test');
  await page.locator('.proposal-meta [data-p-field="clientName"]').fill('Summit Gym');
  await page.locator('.proposal-meta [data-p-field="clientContact"]').fill('Mina · mina@summit.example');
  await page.locator('[data-action="preview"]').click();
  assert.match(await page.locator('.paper-parties').innerText(),/Summit Gym/);
  assert.match(await page.locator('.paper-parties').innerText(),/mina@summit.example/);
  assert(!(await page.locator('.paper-parties').innerText()).includes('alex@example.test'));
  await page.locator('[data-action="edit"]').click();
  await page.locator('.deliverable').first().locator('[data-item-field="unitPrice"]').fill('420');
  let data=await saved(page);
  assert.equal(data.proposals[0].groups[0].items[0].unitPrice,410);
  assert.equal(data.proposals.find(p=>p.id===copyId).groups[0].items[0].unitPrice,420);
  await page.locator('#library-button').click();await page.locator('[data-action="select"][data-id="'+originalId+'"]').click();
  await menuAction(page,'new');await page.locator('#proposal-title').fill('A separate proposal');
  await menuAction(page,'delete-proposal');await page.reload();
  await page.getByRole('button',{name:'Undo deletion',exact:true}).click();
  assert.equal(await value(page,'#proposal-title'),'A separate proposal');
  assert.equal((await saved(page)).proposals.length,3);
  await page.locator('#library-button').click();await page.locator('[data-action="select"][data-id="'+originalId+'"]').click();
  const g=page.locator('.scope-group').first();
  await g.locator('.group-heading summary').click();await g.locator('[data-action="delete-group"]').click();
  await page.reload();await page.getByRole('button',{name:'Undo deletion',exact:true}).click();
  assert.equal(await page.locator('.deliverable').count(),2);
  row=page.locator('.deliverable').last();await row.locator('summary').click();await row.locator('[data-action="delete-item"]').click();
  await page.locator('#terms').fill('A newer payment note must survive restoration.');
  await page.getByRole('button',{name:'Undo deletion',exact:true}).click();
  assert.equal(await value(page,'#terms'),'A newer payment note must survive restoration.');
  assert.equal(await page.locator('.deliverable').count(),2);
  done('Independent duplicates, multiple proposals, durable deletion and non-destructive restore');

  await page.locator('#locale').selectOption('zh-Hant');
  assert.equal(await page.locator('html').getAttribute('lang'),'zh-Hant');
  await page.locator('#currency').selectOption('TWD');
  assert.equal(await page.locator('.grand-total').textContent(),'TWD 469.85');
  const firstExport=await exportFile(page,'all-proposals.json');
  assert.deepEqual(firstExport.data,await saved(page));
  const recipient=await createPage();await importFile(recipient,firstExport.file);
  assert.deepEqual(await saved(recipient),firstExport.data);
  await recipient.locator('#proposal-title').fill('Northline — 接續修改');
  const secondExport=await exportFile(recipient,'continued-proposals.json');
  const recipient2=await createPage();await importFile(recipient2,secondExport.file);await recipient2.reload();
  assert.deepEqual(await saved(recipient2),secondExport.data);
  assert.equal(await value(recipient2,'#proposal-title'),'Northline — 接續修改');
  done('Full JSON transfer into two empty browser contexts, continued editing and exact record retention');

  const beforeImportError=await saved(recipient2);
  await recipient2.locator('#import-file').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{broken')});
  await recipient2.locator('.import-error').waitFor({state:'visible'});assert.deepEqual(await saved(recipient2),beforeImportError);
  const invalid=structuredClone(secondExport.data);invalid.proposals[0].groups[0].items[0].quantity=-5;
  await recipient2.locator('#import-file').setInputFiles({name:'invalid-values.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
  await recipient2.locator('.import-error').waitFor({state:'visible'});assert.deepEqual(await saved(recipient2),beforeImportError);
  await importFile(recipient2,secondExport.file);assert.deepEqual(await saved(recipient2),secondExport.data);
  done('Malformed and invalid-value imports preserve every existing proposal, followed by successful retry');

  const beforeFailure=await saved(recipient2);
  await recipient2.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Storage full','QuotaExceededError');};});
  await recipient2.locator('#proposal-title').fill('Changes retained during a failed save');
  await recipient2.locator('#storage-error').waitFor({state:'visible'});
  assert(await recipient2.locator('#storage-error').isVisible());
  assert.deepEqual(await saved(recipient2),beforeFailure);
  const failedExport=await exportFile(recipient2,'retained-draft.json');
  assert.equal(failedExport.data.proposals.find(p=>p.id===failedExport.data.selectedId).title,'Changes retained during a failed save');
  await recipient2.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;delete window.originalSetItem;});
  await recipient2.locator('[data-action="retry"]').click();await recipient2.reload();
  assert.equal(await value(recipient2,'#proposal-title'),'Changes retained during a failed save');
  assert(!(await recipient2.locator('#storage-error').isVisible()));
  done('Storage write failure keeps visible edits and exportable data; retry commits the latest input');

  await recipient2.locator('#locale').selectOption('en');
  await recipient2.evaluate(()=>{window.printEvents=0;window.addEventListener('beforeprint',()=>window.printEvents++);});
  await recipient2.locator('[data-action="print"]').click();
  assert((await recipient2.evaluate(()=>window.printEvents))>0);
  await recipient2.emulateMedia({media:'print'});
  assert(await recipient2.locator('#client-proposal').isVisible());
  assert(!(await recipient2.locator('.topbar').isVisible()));
  assert((await recipient2.locator('#client-proposal').innerText()).includes('A newer payment note must survive restoration.'));
  const pdf=await recipient2.pdf({format:'A4',printBackground:true,path:evidence?path.join(evidence,'proposal.pdf'):undefined});
  assert(pdf.length>3000);
  await capture(recipient2,'print-proposal');
  await recipient2.emulateMedia({media:'screen'});
  await recipient2.locator('[data-action="preview"]').click();
  assert(await recipient2.locator('.paper-grand').isVisible());
  await recipient2.locator('[data-action="edit"]').click();
  done('Native print action, real A4 PDF output, complete client preview and return to editing');

  const staticView=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:480}});
  await staticView.goto(url);
  assert.equal(await staticView.locator('output').innerText(),'USD 4,500.00');
  await staticView.check('#example-option');
  assert.equal(await staticView.locator('output').innerText(),'USD 4,950.00');
  await staticView.close();
  const example=await browser.newContext({locale:'en-US',timezoneId:'Pacific/Auckland'});contexts.push(example);
  const a=await example.newPage(),b=await example.newPage();
  await a.goto(url);await a.locator('#example-option').press('Space');
  await a.getByRole('button',{name:'Try an example'}).click();
  assert.equal(await a.locator('.grand-total').textContent(),'USD 4,950.00');
  const prior=await exportFile(a,'priced.json'),priced=prior.data.proposals[0];
  assert.equal(Date.parse(priced.validUntil)-Date.parse(priced.issueDate),30*86400000);
  await a.locator('.deliverable summary').first().click();await a.locator('[data-action="delete-item"]:visible').click();
  await importFile(a,prior.file);
  assert.deepEqual(await saved(a),prior.data);
  assert(await a.locator('#undo-notice').isHidden());
  done('Keyboard and static price preview, selected option in the editor, 30 local days and reimport after deletion');

  await b.goto(url);
  await menuAction(a,'duplicate');await a.fill('#proposal-title','Launch correction');
  await b.waitForFunction(()=>JSON.parse(localStorage.getItem('scope.workspace.v1')).proposals.length===2);
  await b.locator('.proposal-meta [data-p-field="clientName"]').fill('New client');
  const both=await saved(b);
  assert.equal(both.proposals[0].clientName,'New client');
  assert.equal(both.proposals[1].title,'Launch correction');
  await b.reload();await b.focus('#terms');
  await a.reload();await a.fill('#proposal-title','Saved from tab A');
  const committed=await saved(a);
  await b.fill('#terms','Terms from tab B');
  await b.locator('[data-action="open-saved"]').waitFor();
  await b.reload();await b.locator('[data-action="open-saved"]').waitFor();
  const draft=await exportFile(b,'tab-b.json');
  assert.equal(draft.data.proposals.find(p=>p.id===draft.data.selectedId).notes,'Terms from tab B');
  assert.deepEqual(await saved(b),committed);
  await b.click('[data-action="open-saved"]');
  await b.click('[data-action="discard-tab"]');
  await b.waitForFunction(()=>document.querySelector('#proposal-title')?.value==='Saved from tab A');
  done('Two tabs retain independent edits and an interrupted draft remains exportable after reload');

  const visual=await createPage();await visual.getByRole('button',{name:'Try an example',exact:true}).click();
  await visual.locator('.brand').click();
  for(const [width,height] of [[1440,1000],[1151,900],[1150,900],[961,900],[960,900],[701,844],[700,844],[390,844],[361,640],[360,640],[320,640],[390,480]]){
    await visual.setViewportSize({width,height});
    const overflow=await noOverflow(visual);assert(overflow.scroll<=overflow.client+1,JSON.stringify({width,height,...overflow}));
    const first=visual.locator('.deliverable').first();await first.locator('[data-item-field="quantity"]').fill('2');
    await first.locator('[data-item-field="quantity"]').fill('1');
    if(width<=700){assert(await first.locator('.number-field>span').first().isVisible());assert(await visual.locator('.mobile-total').isVisible());}
    await visual.locator('[data-action="details"]').click();
    await visual.locator('#dialog [data-p-field="authorName"]').fill('Fieldwork Studio');
    await visual.keyboard.press('Escape');
    assert(!(await visual.locator('#dialog').isVisible()));
    await visual.evaluate(()=>window.scrollTo(0,0));
    if([1440,390,320].includes(width)){
      const audit=await visual.evaluate(auditInterface,{root:'#app',minTextPx:12,targetPx:24});
      observations.push({viewport:{width,height},renderedFindings:audit.findings||[],workspace:await visual.evaluate(measureWorkspace,{workspace:'.working-document',records:'.deliverable'})});
      const axe=await new AxeBuilder({page:visual}).analyze();
      observations.at(-1).axeViolations=axe.violations;
      await capture(visual,'editor-'+width+'x'+height);
      assert.equal(axe.violations.length,0,JSON.stringify(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));
      assert.equal((audit.findings||[]).length,0,JSON.stringify(audit.findings||[]));
    }
  }
  done('Desktop, media-query boundaries, 390px, 320px and short-phone editing, details, keyboard Escape and rendered/axe checks');

  for(const [width,height] of [[320,480],[390,640]]){
    await visual.setViewportSize({width,height});
    await visual.locator('#proposal-title').focus();
    for(let index=0;index<28;index++){
      await visual.keyboard.press('Tab');
      await visual.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const focus=await visual.evaluate(()=>{
        const el=document.activeElement,bar=document.querySelector('.mobile-total');
        if(!el.closest('#editor')||!bar.getClientRects().length)return null;
        const r=el.getBoundingClientRect();
        return {tag:el.tagName,label:el.getAttribute('aria-label')||el.getAttribute('data-item-field'),top:r.top,bottom:r.bottom,height:r.height,limit:bar.getBoundingClientRect().top};
      });
      if(focus&&focus.height<height-100)assert(focus.bottom<=focus.limit-10&&focus.top>=0,JSON.stringify({width,height,index,...focus}));
    }
  }
  done('Tab traversal keeps editor controls above the fixed total on both short-phone viewports');

  await visual.setViewportSize({width:390,height:844});await visual.evaluate(()=>window.scrollTo(0,0));
  for(const [name,options] of [['with-root',2],['fixed-root',{factor:2,includeRoot:false}]]){
    const enlarged=await visual.evaluate(enlargeText,options);
    const first=visual.locator('.deliverable').first();
    await first.locator('[data-item-field="quantity"]').fill('2');
    const after=await visual.evaluate(observeEnlargedText,name);
    const overflow=await noOverflow(visual);assert(overflow.scroll<=overflow.client+1,JSON.stringify({mode:name,...overflow}));
    assert.equal(await first.locator('[data-item-field="quantity"]').inputValue(),'2');
    await capture(visual,'text-200-'+name);
    observations.push({textMode:name,actualFonts:await visual.evaluate(()=>({root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,title:getComputedStyle(document.querySelector('#proposal-title')).fontSize,quantity:getComputedStyle(document.querySelector('[data-item-field="quantity"]')).fontSize})),overflow});
    await visual.evaluate(restoreText);
    await first.locator('[data-item-field="quantity"]').fill('1');
  }
  done('Two independent 200% text enlargement modes with an actual quantity edit');

  const profile=path.join(temp,'browser-profile');
  persistent=await chromium.launchPersistentContext(profile,{headless:true,locale:'en-US',viewport:{width:390,height:844}});
  let offlinePage=persistent.pages()[0];await offlinePage.goto(url);
  await offlinePage.getByRole('button',{name:'Try an example',exact:true}).click();
  await offlinePage.locator('#proposal-title').fill('Offline proposal');
  await offlinePage.evaluate(()=>navigator.serviceWorker.ready);
  await offlinePage.waitForFunction(()=>navigator.serviceWorker.controller);
  await persistent.close();persistent=null;
  persistent=await chromium.launchPersistentContext(profile,{headless:true,locale:'en-US',viewport:{width:390,height:844}});
  await persistent.setOffline(true);offlinePage=persistent.pages()[0];await offlinePage.goto(url+'?from=work');
  assert.equal(await value(offlinePage,'#proposal-title'),'Offline proposal');
  await offlinePage.locator('#proposal-title').fill('Continued after a cold offline return');
  await offlinePage.reload();assert.equal(await value(offlinePage,'#proposal-title'),'Continued after a cold offline return');
  const offlineExport=await exportFile(offlinePage,'offline.json');
  assert.equal(offlineExport.data.proposals[0].title,'Continued after a cold offline return');
  await persistent.close();persistent=null;
  done('Whole-browser restart with connectivity already disabled, followed by edit, reload and JSON export');

  const final=await createPage();await final.getByRole('button',{name:'Try an example',exact:true}).click();
  await final.locator('[data-action="preview"]').click();
  await final.emulateMedia({media:'print'});
  assert.equal(await final.evaluate(()=>getComputedStyle(document.documentElement).backgroundColor),'rgb(255, 255, 255)');
  assert.equal(await final.locator('.paper-option').first().evaluate(el=>getComputedStyle(el).display),'block');
  const samplePdf=await final.pdf({format:'A4',printBackground:true,path:evidence?path.join(evidence,'sample-one-page.pdf'):undefined});
  assert.equal((samplePdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1,'The four-item sample should fit on one readable A4 page.');
  await final.emulateMedia({media:'screen'});
  await final.locator('[data-action="edit"]').click();
  done('Sample PDF has a white page background, separated option labels and one complete A4 page');
  await final.locator('.brand').click();await final.evaluate(()=>document.fonts.ready);
  if(process.env.SCOPE_CAPTURE==='1')await final.screenshot({path:'docs/apps/scope/preview.jpg',type:'jpeg',quality:78,fullPage:true});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({status:'passed',checks,observations:observations.map(o=>o.viewport?{viewport:o.viewport,renderedFindings:o.renderedFindings,axeViolationCount:o.axeViolations.length,workspace:o.workspace.workspace}:o)},null,2));
}catch(error){
  if(page&&evidence)await page.screenshot({path:path.join(evidence,'first-failure.png'),fullPage:true}).catch(()=>{});
  console.error(error);process.exitCode=1;
}finally{
  if(persistent)await persistent.close().catch(()=>{});
  for(const c of contexts)await c.close().catch(()=>{});
  await browser.close();await new Promise(resolve=>server.close(resolve));await rm(temp,{recursive:true,force:true});
}
