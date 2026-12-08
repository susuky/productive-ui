import {createRequire} from 'node:module';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const req=createRequire(resolve('package.json'));
const {chromium}=req('playwright');
const mod=req('@axe-core/playwright'),AxeBuilder=mod.default??mod.AxeBuilder;
const skill=resolve('.artifacts/material-refinement-249/candidate/skills/productive-ui');
const {auditInterface}=await import(pathToFileURL(resolve(skill,'scripts/audit-interface.mjs')));
const {measureWorkspace}=await import(pathToFileURL(resolve(skill,'scripts/measure-workspace.mjs')));
const {enlargeText,observeEnlargedText}=await import(pathToFileURL(resolve(skill,'scripts/text-enlargement.mjs')));
const onlyContracts=process.argv[3]==='contracts';
const run=process.argv[2]??'replay-1',out=resolve('evidence/v08/material-refinement-249',run);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
const reports=[];
const fixtures={};
for(const key of ['pickup','pottery','pickup-labeled','pottery-labeled','pickup-stack'])fixtures[key]=JSON.parse(await readFile(resolve('.artifacts/material-refinement-249/inputs',key+'.json'),'utf8'));
const save=(name,value)=>writeFile(resolve(out,name+'.json'),JSON.stringify(value,null,2)+'\n');
const settle=page=>page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});
async function shot(page,name){await settle(page);await page.screenshot({path:resolve(out,name+'.jpg'),quality:88,fullPage:false});}
async function audit(page,name,root='body'){
 const local=await page.evaluate(auditInterface,{root});
 const axe=await new AxeBuilder({page}).include(root).analyze();
 await save(name+'-audit',{local,axe:{violations:axe.violations,incomplete:axe.incomplete,testEngine:axe.testEngine}});
 return {name,findings:local.findings,manual:local.manual??[],axe:axe.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))};
}
async function geometry(page,candidate){
 return page.evaluate(({candidate})=>{
  const bounds=selector=>{const el=document.querySelector(selector);if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,text:el.innerText};};
  return {viewport:{width:innerWidth,height:innerHeight},scroll:{x:scrollX,y:scrollY},documentWidth:document.documentElement.scrollWidth,firstRecord:bounds('.pui-record'),detail:bounds(candidate?'#record-detail':'#edit'),action:bounds(candidate?'#edit-record':'#edit button[type=submit]'),title:bounds(candidate?'#record-title':'#edit h2')};
 },{candidate});
}
async function inspectControls(page,selectors){
 const controls=[];
 for(const selector of selectors){
  await page.locator(selector).evaluate(el=>el.scrollIntoView({block:"center"}));
  await settle(page);
  controls.push({selector,bounds:await page.evaluate(measureWorkspace,{workspace:selector}),native:await page.locator(selector).evaluate(el=>{const s=getComputedStyle(el);const r=el.getBoundingClientRect();return {tag:el.tagName,value:el.value,text:el.innerText,font:s.fontSize,lineHeight:s.lineHeight,appearance:s.appearance,width:r.width,height:r.height,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth};})});
 }
 return controls;
}
async function assertRecord(page,record,states){
 assert.equal(await page.locator('#record-title').textContent(),record.title);
 assert.equal(await page.locator('#record-meta').textContent(),record.meta??'');
 assert.equal(await page.locator('#record-value').textContent(),String(record.value??''));
 assert.equal(await page.locator('#record-state').textContent(),states[record.state??'attention']??record.state);
}
for(const viewport of (onlyContracts?[]:[{width:1440,height:1000},{width:390,height:844},{width:320,height:640}])){
 for(const product of ['pickup','pottery']){
  for(const version of ['before','candidate']){
   const candidate=version==='candidate',name=version+'-'+product+'-'+viewport.width;
   const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   const report={name,viewport,checks:[],audits:[],errors},fixture=fixtures[product];
   try{
    await page.goto('http://127.0.0.1:25070/'+version+'/'+product+'/material-preview.html');await settle(page);
    report.initial=await geometry(page,candidate);
    report.workspace=await page.evaluate(measureWorkspace,{workspace:'.pui-workspace',records:'.pui-record',text:'.pui-record strong'});
    await shot(page,name+'-first');report.audits.push(await audit(page,name+'-first'));
    assert.equal(await page.locator('.pui-record').count(),fixture.examples.length);
    report.checks.push('all supplied records rendered');
    for(let i=0;i<fixture.examples.length;i++){
     const row=page.locator('.pui-record').nth(i),record=fixture.examples[i];
     const values={title:await row.locator('strong').textContent(),meta:await row.locator('.pui-meta').textContent(),value:await row.locator('.pui-record-value').textContent(),state:await row.locator('.pui-badge').textContent()};
     assert.deepEqual(values,{title:record.title,meta:record.meta??'',value:String(record.value??''),state:fixture.states[record.state??'attention']??record.state});
     await row.focus();await page.keyboard.press('Enter');
     if(candidate)await assertRecord(page,record,fixture.states);
     if(i===1){await shot(page,name+'-second-selected');report.second=await geometry(page,candidate);}
    }
    if(!candidate){
     await page.locator('.pui-record').nth(1).click();
     const shownTitle=await page.locator('#edit input').first().inputValue();
     report.baselineSelection={selected:fixture.examples[1].title,shownTitle,detailFollowsSelection:shownTitle===fixture.examples[1].title};
     await page.locator('#edit').scrollIntoViewIfNeeded();await shot(page,name+'-stale-form');
     report.checks.push('baseline unchanged form observed');
    }else{
     report.checks.push('every complete record and state follows keyboard selection');
     await page.locator('.pui-record').nth(1).click();await assertRecord(page,fixture.examples[1],fixture.states);
     await page.locator('#edit-record').click();
     assert.equal(await page.locator('#edit-title').inputValue(),fixture.examples[1].title);
     assert.equal(await page.locator('#edit-meta').inputValue(),fixture.examples[1].meta);
     assert.equal(await page.locator('#edit-value').inputValue(),fixture.examples[1].value);
     assert.equal(await page.locator('#edit-state').inputValue(),fixture.examples[1].state);
     await page.locator('#edit-title').fill('取消的預覽文字');
     await page.locator('#cancel-edit').click();
     await assertRecord(page,fixture.examples[1],fixture.states);
     assert.equal(await page.evaluate(()=>document.activeElement.id),'edit-record');
     report.checks.push('cancel retains original selected record and returns focus');
     await page.locator('#edit-record').click();
     const changed={...fixture.examples[1],title:fixture.examples[1].title+'｜預覽校對',meta:fixture.examples[1].meta+'\n預覽文字：保留換行與完整內容。',value:fixture.examples[1].value,state:'negative'};
     await page.locator('#edit-title').fill(changed.title);await page.locator('#edit-meta').fill(changed.meta);await page.locator('#edit-state').selectOption(changed.state);
     await shot(page,name+'-editing');report.audits.push(await audit(page,name+'-editing','#edit-dialog'));
     await page.locator('#edit button[type=submit]').click();
     await assertRecord(page,changed,fixture.states);
     assert.equal(await page.locator('.pui-record').nth(1).locator('strong').textContent(),changed.title);
     assert.equal(await page.locator('.pui-record').nth(1).locator('.pui-meta').textContent(),changed.meta);
     assert.equal(await page.locator('.pui-record').nth(1).locator('.pui-badge').textContent(),fixture.states.negative);
     assert.equal(await page.locator('#feedback').textContent(),'已更新本頁預覽');
     await shot(page,name+'-applied');report.audits.push(await audit(page,name+'-applied'));
     report.checks.push('preview edit updates same row and full detail with truthful page-scoped feedback');
     await page.locator('.pui-record').nth(0).click();await assertRecord(page,fixture.examples[0],fixture.states);
     await page.locator('.pui-record').nth(1).click();await assertRecord(page,changed,fixture.states);
     await page.locator('.pui-record').nth(2).click();await assertRecord(page,fixture.examples[2],fixture.states);
     report.checks.push('neighbors retain all original values; edited record survives reselection');
     assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});
     await page.reload();await assertRecord(page,fixture.examples[0],fixture.states);
     await page.locator('.pui-record').nth(1).click();await assertRecord(page,fixture.examples[1],fixture.states);
     report.checks.push('reload restores authored examples; no storage side effects');
     if(viewport.width===390){
      await page.locator('#show-components').click();await page.locator('#check-sample').click();
      assert.equal(await page.locator('#sample-field').getAttribute('aria-invalid'),'true');
      assert.equal(await page.locator('#sample-error').isVisible(),true);
      await shot(page,name+'-component-error');report.audits.push(await audit(page,name+'-component-error','#components-dialog'));
      await page.locator('#sample-field').fill('完整內容');assert.equal(await page.locator('#sample-error').isVisible(),false);
      await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.id),'show-components');
      report.checks.push('component states reachable; native dialog validates and returns focus');
     }
     assert.equal(errors.length,0);
    }
    report.passed=true;
   }catch(error){report.passed=false;report.error=error.stack;await shot(page,name+'-failure').catch(()=>{});}
   await save(name+'-journey',report);reports.push(report);console.log(name+': '+(report.passed?'complete':report.error));
   await context.close();
  }
 }
}
for(const viewport of (onlyContracts?[]:[{width:390,height:844},{width:320,height:640}])){
 for(const product of ['pickup','pottery']){
  for(const includeRoot of [true,false]){
   for(const version of ['before','candidate']){
    const candidate=version==='candidate',name=version+'-'+product+'-'+viewport.width+'-2x-'+(includeRoot?'root':'fixed-root');
    const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[],report={name,viewport,includeRoot,errors,checks:[],audits:[]};
    page.on('pageerror',e=>errors.push(e.message));
    try{
     await page.goto('http://127.0.0.1:25070/'+version+'/'+product+'/material-preview.html');await settle(page);
     report.enlargement=await page.evaluate(enlargeText,{factor:2,includeRoot});await shot(page,name+'-first');
     report.initial=await geometry(page,candidate);
     await page.locator('.pui-record').nth(1).focus();await page.keyboard.press('Enter');
     if(candidate)await assertRecord(page,fixtures[product].examples[1],fixtures[product].states);
     else await page.locator('#edit').scrollIntoViewIfNeeded();
     report.afterSelection=await page.evaluate(observeEnlargedText,'after-selection');
     await shot(page,name+'-selected');report.audits.push(await audit(page,name+'-selected'));
     if(candidate){
      report.detail=await page.evaluate(measureWorkspace,{workspace:'#record-detail',text:'#record-title'});
      report.action=await page.evaluate(measureWorkspace,{workspace:'#edit-record'});
      await page.locator('#edit-record').click();
      report.editing=await page.evaluate(observeEnlargedText,'after-opening-editor');
      await shot(page,name+'-editor-top');
      report.audits.push(await audit(page,name+'-editor','#edit-dialog'));
      report.controls=await inspectControls(page,['#edit-title','#edit-meta','#edit-value','#edit-state','#edit button[type=submit]','#cancel-edit']);
      await page.locator('#edit-state').selectOption('positive');
      await page.locator('#edit-state').scrollIntoViewIfNeeded();await shot(page,name+'-editor-controls');
      await page.locator('#edit button[type=submit]').click();
      await assertRecord(page,{...fixtures[product].examples[1],state:'positive'},fixtures[product].states);
      report.afterApply=await page.evaluate(observeEnlargedText,'after-apply');
      report.checks.push('selected full record readable and edit applied through native controls at actual 2x');
      assert.ok(report.controls.every(c=>c.bounds.workspace.fullyWithinClip&&c.bounds.workspace.hitTest.reachablePoints===c.bounds.workspace.hitTest.sampleCount),'all operated controls within clipping bounds');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
     }
     assert.equal(errors.length,0);report.passed=true;
    }catch(error){report.passed=false;report.error=error.stack;await shot(page,name+'-failure').catch(()=>{});}
    await save(name+'-journey',report);reports.push(report);console.log(name+': '+(report.passed?'complete':report.error));await context.close();
   }
  }
 }
}
for(const product of ['pickup-labeled','pottery-labeled','pickup-stack']){
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),fixture=fixtures[product],report={name:product,checks:[]};
 try{
  await page.goto('http://127.0.0.1:25070/candidate/'+product+'/material-preview.html');
  await page.locator('.pui-record').nth(2).click();await assertRecord(page,fixture.examples[2],fixture.states);
  report.layout=await page.locator('.pui-workspace').evaluate(el=>({layout:el.dataset.layout,columns:getComputedStyle(el).gridTemplateColumns}));
  if(product==='pickup-stack')assert.equal(report.layout.columns.split(' ').length,1);
  await page.locator('#edit-record').click();
  if(fixture.labels)for(const [key,label] of Object.entries(fixture.labels))assert.equal(await page.locator('#edit-dialog').getByRole(key==='state'?'combobox':'textbox',{name:label,exact:true}).inputValue(),fixture.examples[2][key]);
  await shot(page,product+'-semantic-editor');report.checks.push('optional semantic labels and original complete record; layout honored');report.passed=true;
 }catch(error){report.passed=false;report.error=error.stack;}
 await save(product+'-contract',report);reports.push(report);await context.close();
}
await save('summary',reports.map(({name,passed,error,checks,errors,audits})=>({name,passed,error,checks,errors,audits})));
await browser.close();
const failed=reports.filter(r=>!r.passed);
console.log(JSON.stringify({cases:reports.length,passed:reports.length-failed.length,failed:failed.map(r=>({name:r.name,error:r.error}))},null,2));
if(failed.length)process.exitCode=1;
