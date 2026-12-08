import {createRequire} from 'node:module';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const req=createRequire(resolve('package.json'));
const {chromium}=req('playwright'),am=req('@axe-core/playwright'),AxeBuilder=am.default??am.AxeBuilder;
const skill=resolve('.artifacts/material-refinement-249/candidate/skills/productive-ui');
const {auditInterface}=await import(pathToFileURL(resolve(skill,'scripts/audit-interface.mjs')));
const {measureWorkspace}=await import(pathToFileURL(resolve(skill,'scripts/measure-workspace.mjs')));
const {enlargeText,observeEnlargedText}=await import(pathToFileURL(resolve(skill,'scripts/text-enlargement.mjs')));
const out=resolve('evidence/v08/material-refinement-249/container-refinement');await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
const settle=page=>page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));await new Promise(requestAnimationFrame);});
const write=(name,value)=>writeFile(resolve(out,name+'.json'),JSON.stringify(value,null,2)+'\n');
const reports=[],baselines={};
const modes=[{width:320,height:640,factor:1,includeRoot:false},{width:390,height:844,factor:2,includeRoot:true},{width:390,height:844,factor:2,includeRoot:false},{width:320,height:640,factor:2,includeRoot:true},{width:320,height:640,factor:2,includeRoot:false}];
async function reading(page){
 return page.evaluate(()=>({
  width:innerWidth,documentWidth:document.documentElement.scrollWidth,
  containerFont:getComputedStyle(document.querySelector('.pui-collection')).fontSize,
  records:[...document.querySelectorAll('.pui-record')].map(row=>{
   const main=row.querySelector('strong'),meta=row.querySelector('.pui-meta'),range=document.createRange();range.selectNodeContents(main);
   const titleLines=[...new Set([...range.getClientRects()].map(r=>Math.round(r.y)))].length;
   const value=row.querySelector('.pui-record-value').innerText,state=row.querySelector('.pui-badge').innerText;
   const phones=[];const text=meta.textContent;
   for(const match of text.matchAll(/\b\d{10}\b/g)){const range=document.createRange();range.setStart(meta.firstChild,match.index);range.setEnd(meta.firstChild,match.index+10);phones.push({value:match[0],lines:[...new Set([...range.getClientRects()].map(r=>Math.round(r.y)))].length});}
   const r=row.getBoundingClientRect(),side=row.querySelector('.pui-record-side');
   return {title:main.textContent,meta:text,value,state,titleLines,phones,sideDisplay:getComputedStyle(side).display,bounds:{x:r.x,y:r.y,width:r.width,height:r.height}};
  })
 }));
}
async function audit(page,root='body'){
 const local=await page.evaluate(auditInterface,{root}),axe=await new AxeBuilder({page}).include(root).analyze();
 return {local,axe:{violations:axe.violations,incomplete:axe.incomplete}};
}
for(const mode of modes)for(const product of ['pickup','pottery'])for(const version of ['pre-container','candidate']){
 const key=product+'-'+mode.width+'-'+(mode.factor===1?'normal':'2x-'+(mode.includeRoot?'root':'fixed-root')),name=version+'-'+key;
 const context=await browser.newContext({viewport:{width:mode.width,height:mode.height}}),page=await context.newPage(),errors=[],report={name,mode,product,errors,checks:[]};
 const fixture=JSON.parse(await readFile(resolve('.artifacts/material-refinement-249/inputs',product+'.json'),'utf8'));
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:25070/'+version+'/'+product+'/material-preview.html');await settle(page);
  if(mode.factor===2)report.enlargement=await page.evaluate(enlargeText,{factor:2,includeRoot:mode.includeRoot});
  await settle(page);report.reading=await reading(page);
  await page.screenshot({path:resolve(out,name+'-first.jpg'),quality:90});
  if(version==='pre-container')baselines[key]=report.reading;
  else{
   if(mode.factor===1){
    assert.deepEqual(report.reading,baselines[key],'ordinary 320 geometry/content/density unchanged');
    report.checks.push('ordinary 320 record geometry, content and density unchanged');
   }else{
    assert.ok(report.reading.records.every(r=>r.sideDisplay==='flex'),'font-relative container rule reflows value/state');
    if(product==='pickup'){
     assert.ok(report.reading.records.flatMap(r=>r.phones).every(p=>p.lines===1),'complete phone numbers remain on one line');
     assert.ok(report.reading.records.every(r=>r.titleLines<=2),'original titles use no more than two lines');
    }
    report.checks.push('enlarged records give title/metadata full width and place value/state beneath');
   }
   assert.equal(report.reading.documentWidth,mode.width);
   for(let i=0;i<fixture.examples.length;i++)assert.deepEqual({title:report.reading.records[i].title,meta:report.reading.records[i].meta,value:report.reading.records[i].value,state:report.reading.records[i].state},{...fixture.examples[i],state:fixture.states[fixture.examples[i].state]});
   report.firstAudit=await audit(page);
   await page.locator('.pui-record').nth(1).focus();await page.keyboard.press('Enter');await settle(page);
   assert.equal(await page.locator('#record-title').textContent(),fixture.examples[1].title);
   assert.equal(await page.locator('#record-meta').textContent(),fixture.examples[1].meta);
   assert.equal(await page.locator('#record-value').textContent(),fixture.examples[1].value);
   if(mode.factor===2)report.afterSelection=await page.evaluate(observeEnlargedText,'after-keyboard-selection');
   await page.screenshot({path:resolve(out,name+'-selected.jpg'),quality:90});
   await page.locator('#edit-record').click();await settle(page);
   report.editorAudit=await audit(page,'#edit-dialog');report.controls=[];
   for(const selector of ['#edit-title','#edit-meta','#edit-value','#edit-state','#edit button[type=submit]','#cancel-edit']){
    await page.locator(selector).evaluate(el=>el.scrollIntoView({block:'center'}));await settle(page);
    const bounds=await page.evaluate(measureWorkspace,{workspace:selector});
    assert.equal(bounds.workspace.fullyWithinClip,true);
    assert.equal(bounds.workspace.hitTest.reachablePoints,bounds.workspace.hitTest.sampleCount);
    report.controls.push({selector,bounds,font:await page.locator(selector).evaluate(el=>getComputedStyle(el).fontSize)});
   }
   await page.locator('#edit-state').scrollIntoViewIfNeeded();await page.screenshot({path:resolve(out,name+'-editor-controls.jpg'),quality:90});
   await page.locator('#edit button[type=submit]').click();await settle(page);
   assert.equal(await page.locator('#record-meta').textContent(),fixture.examples[1].meta);
   assert.equal(await page.locator('#feedback').textContent(),'已更新本頁預覽');
   if(mode.factor===2)report.afterApply=await page.evaluate(observeEnlargedText,'after-apply');
   report.checks.push('keyboard selection, exact full values, editor controls and preview apply continue to work');
   assert.equal(report.firstAudit.local.findings.length+report.editorAudit.local.findings.length,0);
   assert.equal(report.firstAudit.axe.violations.length+report.editorAudit.axe.violations.length,0);
  }
  assert.equal(errors.length,0);report.passed=true;
 }catch(error){report.error=error.stack;report.passed=false;await page.screenshot({path:resolve(out,name+'-failure.jpg'),quality:90}).catch(()=>{});}
 await write(name,report);reports.push({name,passed:report.passed,error:report.error,errors,checks:report.checks,reading:report.reading});console.log(name+': '+(report.passed?'complete':report.error));await context.close();
}
await browser.close();await write('summary',reports);console.log(JSON.stringify({cases:reports.length,passed:reports.filter(r=>r.passed).length,failed:reports.filter(r=>!r.passed)},null,2));if(reports.some(r=>!r.passed))process.exitCode=1;
