import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,stat,rm,cp,readdir} from 'node:fs/promises';
import {resolve,extname,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const root=process.env.PUI_REPO||process.cwd(),base=resolve(root,process.env.PUI_SOURCE||'.artifacts/borrowed-evolution-243');
const version=process.argv[2]||'candidate-v1',run=process.argv[3]||'run1',isCandidate=version!=='baseline';
const evidence=resolve(root,'evidence/v08/borrowed-evolution-243'),out=resolve(root,process.env.PUI_OUT||'evidence/v08/borrowed-evolution-243',version+'-'+run);
const profile=resolve(root,'.artifacts/borrowed-evolution-243/profiles',version+'-'+run),port=Number(process.env.PUI_PORT||24726);
const require=createRequire(root+'/package.json'),{chromium}=require('playwright'),a=require('@axe-core/playwright'),AxeBuilder=a.default||a.AxeBuilder;
const {auditInterface}=await import(pathToFileURL(resolve(root,'skills/productive-ui/scripts/audit-interface.mjs')));
const {measureWorkspace}=await import(pathToFileURL(resolve(root,'skills/productive-ui/scripts/measure-workspace.mjs')));
const {enlargeText,observeEnlargedText,restoreText}=await import(pathToFileURL(resolve(root,'skills/productive-ui/scripts/text-enlargement.mjs')));
const inputs=JSON.parse(await readFile(resolve(base,'INPUTS.json'),'utf8')),correction=JSON.parse(await readFile(resolve(base,'CORRECTION-INPUTS.json'),'utf8'));
const fixture=JSON.parse(await readFile(resolve(base,'fixture.json'),'utf8'));
await mkdir(out,{recursive:true});
async function archiveFile(from,to){const s=await stat(from);if(s.isDirectory()){await mkdir(to,{recursive:true});for(const item of await readdir(from))await archiveFile(resolve(from,item),resolve(to,item));return}await mkdir(resolve(to,'..'),{recursive:true});let exists=false;try{await stat(to);exists=true}catch{}if(exists){assert.ok((await readFile(from)).equals(await readFile(to)),'Previously frozen source differs: '+to)}else await cp(from,to)}
for(const name of [version,'brand','fixture.json','INPUTS.json','CORRECTION-INPUTS.json','design.intent.json'])await archiveFile(resolve(base,name),resolve(evidence,'source',name));
for(const file of await readdir(resolve(root,'.artifacts/borrowed-evolution-243')))if(file.endsWith('.mjs'))await archiveFile(resolve(root,'.artifacts/borrowed-evolution-243',file),resolve(evidence,'runners',file));
await archiveFile(fileURLToPath(import.meta.url),resolve(evidence,'runners',basename(fileURLToPath(import.meta.url))));
let context,page,server,downloadIndex=0;const results=[],errors=[],metrics={};
const url='http://127.0.0.1:'+port+'/'+version+'/';
async function save(name,value){await writeFile(resolve(out,name),typeof value==='string'?value:JSON.stringify(value,null,2)+'\n')}
async function startServer(){server=createServer(async(req,res)=>{try{let path=resolve(base,'.'+new URL(req.url,'http://local').pathname);if((await stat(path)).isDirectory())path=resolve(path,'index.html');const data=await readFile(path);res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(port,'127.0.0.1',r))}
async function settled(){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
async function snap(name){await settled();await page.screenshot({path:resolve(out,name+'.png'),fullPage:false,animations:'disabled'})}
async function audit(name){const pui=await page.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24}),axe=await new AxeBuilder({page}).analyze(),measure=await page.evaluate(measureWorkspace,{workspace:'.ledger',records:'.tool-record',text:'.tool-title strong'});await save(name+'.json',{pui,axe,measure});return{puiFindings:pui.findings.length,axeViolations:axe.violations.length,overflow:measure.pageOverflowPx}}
async function layout(){return page.evaluate(()=>({ledgerTop:document.querySelector('.ledger').getBoundingClientRect().top,ledgerDocumentTop:document.querySelector('.ledger').getBoundingClientRect().top+scrollY,scrollY,toolbarHeight:document.querySelector('.toolbar').getBoundingClientRect().height,noticeHeight:document.querySelector('#notice').getBoundingClientRect().height,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)}))}
async function test(name,fn){try{const detail=await fn();results.push({name,status:'passed',detail:detail??null});console.log(JSON.stringify(results.at(-1)))}catch(e){results.push({name,status:'failed',error:e.message});console.log(JSON.stringify(results.at(-1)));await snap('failure-'+results.length).catch(()=>{});await save('failure-'+results.length+'.txt',e.stack);throw e}}
function observed(name,detail){results.push({name,status:'observed',detail});console.log(JSON.stringify(results.at(-1)))}
async function openDialogs(){return page.locator('dialog[open]').count()}
async function focus(){await settled();return page.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id||null,select:document.activeElement.dataset.select||null,action:document.activeElement.dataset.action||null,reservation:document.activeElement.dataset.reservation||null,text:document.activeElement.textContent}))}
async function select(id){await page.locator('#list [data-select="'+id+'"]').click()}
async function detailArea(){return await page.locator('#detail-dialog').getAttribute('open')!==null?'#mobile-detail':'#detail'}
async function action(mode,reservation){const area=await detailArea();await page.locator(area+' [data-action="'+mode+'"]'+(reservation?'[data-reservation="'+reservation+'"]':'')).click()}
async function fill(name,value){await page.locator('#operation-form [name="'+name+'"]').fill(value)}
async function fillFields(values){for(const [name,value]of Object.entries(values))await fill(name,value)}
async function submit(){await page.locator('#operation-form button[type=submit]').click();await page.locator('#editor').waitFor({state:'hidden'});await settled()}
async function closeEditor(){await page.locator('#close-editor').click();await page.locator('#editor').waitFor({state:'hidden'});await settled()}
async function closeDetail(){if(await page.locator('#detail-dialog').getAttribute('open')!==null){await page.locator('.detail-close').click();await page.locator('#detail-dialog').waitFor({state:'hidden'});await settled()}}
async function openMenu(){await closeDetail();if(await page.locator('#data-menu').getAttribute('open')===null)await page.locator('#data-menu>summary').click()}
async function exported(label){await openMenu();const ev=page.waitForEvent('download');await page.locator('#export').click();const download=await ev,path=resolve(out,String(++downloadIndex).padStart(2,'0')+'-'+label+'.json');await download.saveAs(path);const bytes=await readFile(path,'utf8');return{path,bytes,data:JSON.parse(bytes)}}
async function importFile(path){await openMenu();const ev=page.waitForEvent('filechooser');await page.locator('#import').click();await(await ev).setFiles(path);await page.locator('#confirm-simple').click();await page.locator('#editor').waitFor({state:'hidden'});await page.locator('.tool-row').first().waitFor();await settled()}
async function reload(){await page.reload();await page.locator('.tool-row').first().waitFor();await settled()}
function tool(data,id){return data.tools.find(t=>t.id===id)}
function expectedTools(before,id,mutate){const expected=structuredClone(before.tools);mutate(expected.find(t=>t.id===id));return expected}
function neighborDrafts(data,except=[]){return Object.fromEntries(Object.entries(data.drafts).filter(([key])=>!except.includes(key)))}
async function detailFocus(mode,reservation){const f=await focus();assert.equal(f.tag,'BUTTON');assert.equal(f.action,mode);assert.equal(f.reservation,reservation||null);return f}
let originalDrafts,afterContact,correctedLoan,correctedReservation;
try{
 await startServer();
 context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:process.env.PUI_CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox'],viewport:{width:1440,height:900},acceptDownloads:true,locale:'zh-TW',timezoneId:'UTC'});
 page=context.pages()[0]||await context.newPage();page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url,{waitUntil:'load'});await page.locator('.tool-row').first().waitFor();await page.evaluate(()=>document.fonts.ready);
 await snap('first-desktop');metrics.initialDesktop=await layout();const desktopAudit=await audit('first-desktop-audit');
 await page.setViewportSize({width:390,height:844});await snap('first-phone');metrics.initialPhone=await layout();const phoneAudit=await audit('first-phone-audit');
 await select('T02');await snap('first-detail-phone');await closeDetail();await page.setViewportSize({width:1440,height:900});
 await test('first native export contains all eight original records',async()=>{const b=await exported('initial-native');assert.deepEqual(b.data.tools,fixture.tools);assert.deepEqual(b.data.drafts,{});return{native:b.path,toolsEqual:true,desktopAudit,phoneAudit}});
 await test('two complete neighboring drafts entered through native forms',async()=>{
  await select('T06');await action('reserve');for(const k of ['person','contact','note'])await fill(k,inputs.unfinishedInput[k]);await snap('original-long-draft-desktop');await closeEditor();
  await page.locator('#new-tool').click();await fillFields(correction.newToolDraft);await closeEditor();await reload();
  const b=await exported('two-neighbor-drafts');assert.equal(Object.keys(b.data.drafts).length,2);for(const k of ['person','contact','note'])assert.equal(b.data.drafts['reserve:T06'].values[k],inputs.unfinishedInput[k]);for(const [k,v]of Object.entries(correction.newToolDraft))assert.equal(b.data.drafts['new:new'].values[k],v);originalDrafts=b.data.drafts;return{native:b.path,drafts:b.data.drafts};
 });
 await test('native continuous typing Undo and Redo',async()=>{
  await select('T07');await action('edit');const input=page.locator('[name=name]'),before=await input.inputValue();await input.focus();await input.press('End');await input.pressSequentially(' calibrated indoors',{delay:18});const typed=await input.inputValue();await input.press('Control+z');const undo=await input.inputValue();await input.press('Control+Shift+z');const redo=await input.inputValue();await save('native-undo-redo.json',{before,typed,undo,redo});assert.equal(undo,before);assert.equal(redo,typed);await snap('native-undo-redo');await page.locator('#discard-draft').click();await page.locator('#editor').waitFor({state:'hidden'});return{before,typed,undo,redo};
 });
 await test('phone reserve back, Escape, reload and long-draft continuity',async()=>{
  await page.setViewportSize({width:390,height:844});await select('T06');await action('reserve');const modals=await openDialogs();await snap('original-long-draft-phone');
  for(const k of ['person','contact','note'])assert.equal(await page.locator('[name="'+k+'"]').inputValue(),inputs.unfinishedInput[k]);
  await closeEditor();const backFocus=await focus();assert.equal(await openDialogs(),1);await action('reserve');await page.keyboard.press('Escape');await page.locator('#editor').waitFor({state:'hidden'});const escapeFocus=await focus();await closeDetail();const rowFocus=await focus();
  await reload();await select('T06');await action('reserve');for(const k of ['person','contact','note'])assert.equal(await page.locator('[name="'+k+'"]').inputValue(),inputs.unfinishedInput[k]);await snap('reloaded-long-draft-phone');await closeEditor();await closeDetail();
  if(isCandidate){assert.equal(modals,1);assert.equal(backFocus.action,'reserve');assert.equal(escapeFocus.action,'reserve')}
  assert.equal(rowFocus.select,'T06');await page.setViewportSize({width:1440,height:900});return{modalsWhileEditing:modals,backFocus,escapeFocus,rowFocus,originalLongInputPreserved:true};
 });
 await test('success and Undo keep a usable work area at both sizes',async()=>{
  await select('T07');const before=await exported('before-common-edit');await action('edit');await fill('note',correction.inventoryNote);await submit();metrics.successDesktopAtReturn=await layout();await page.evaluate(()=>scrollTo(0,0));await snap('success-desktop');metrics.successDesktop=await layout();const feedback=await page.locator('#notice').innerText();
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await snap('success-phone');metrics.successPhone=await layout();
  await page.locator('#undo').click();const b=await exported('after-common-undo');assert.deepEqual(b.data.tools,before.data.tools);assert.deepEqual(neighborDrafts(b.data,['edit:T07']),originalDrafts);
  await page.setViewportSize({width:1440,height:900});await select('T07');await action('edit');await page.locator('#discard-draft').click();await page.locator('#editor').waitFor({state:'hidden'});
  if(isCandidate){assert.equal(metrics.successDesktop.ledgerTop,metrics.initialDesktop.ledgerTop);assert.equal(metrics.successPhone.ledgerTop,metrics.initialPhone.ledgerTop)}
  return{feedback,desktop:metrics.successDesktop,phone:metrics.successPhone,desktopLedgerShift:metrics.successDesktop.ledgerTop-metrics.initialDesktop.ledgerTop,phoneLedgerShift:metrics.successPhone.ledgerTop-metrics.initialPhone.ledgerTop,native:b.path,toolsRestored:true,neighborsPreserved:true};
 });
 await select('T02');
 if(!isCandidate){
  const visible=await page.locator('#detail').innerText(),loanControls=await page.locator('#detail [data-action=loan-edit]').count(),reservationControls=await page.locator('#detail [data-action=reservation-edit]').count();
  await snap('correction-availability-desktop');await action('edit');const fields=await page.locator('#operation-form [name]').evaluateAll(es=>es.map(e=>({name:e.name,value:e.value})));await snap('existing-edit-fields');await closeEditor();
  observed('baseline direct correction availability',{loanControls,reservationControls,existingInventoryEditFields:fields,detailText:visible});
  await page.setViewportSize({width:390,height:844});await select('T02');await snap('correction-availability-phone');await closeDetail();
  const b=await exported('baseline-final-native');assert.deepEqual(b.data.tools,fixture.tools);assert.deepEqual(b.data.drafts,originalDrafts);
 }else{
  await test('overdue loan contact correction preserves complete record and history',async()=>{
   const before=await exported('before-loan-correction');await action('loan-edit');assert.equal(await page.locator('[name=due]').inputValue(),'2026-12-07');await fill('contact',correction.contactOnly);await submit();const f=await detailFocus('loan-edit');afterContact=await exported('after-contact-only');assert.deepEqual(afterContact.data.tools,expectedTools(before.data,'T02',t=>t.loan.contact=correction.contactOnly));assert.deepEqual(afterContact.data.drafts,originalDrafts);return{native:afterContact.path,originalDue:tool(afterContact.data,'T02').loan.due,completeRecordsCompared:true,historyUnchanged:true,focus:f};
  });
  await test('full existing loan correction, actual app Undo and ordinary reapply',async()=>{
   await action('loan-edit');await fillFields(correction.loan);await snap('loan-correction-full-input-desktop');await submit();await reload();correctedLoan=await exported('after-full-loan-correction');assert.deepEqual(correctedLoan.data.tools,expectedTools(afterContact.data,'T02',t=>Object.assign(t.loan,correction.loan)));assert.deepEqual(correctedLoan.data.drafts,originalDrafts);
   await select('T02');await snap('corrected-loan-desktop');await page.setViewportSize({width:390,height:844});await select('T02');await snap('corrected-loan-phone');assert.equal(await page.locator('#mobile-detail [data-undo]').count(),1);await page.locator('#mobile-detail [data-undo]').click();await snap('correction-undo-phone');const undone=await exported('loan-correction-undone');assert.deepEqual(undone.data.tools,afterContact.data.tools);assert.deepEqual(neighborDrafts(undone.data,['loan-edit:T02']),originalDrafts);assert.deepEqual(undone.data.drafts['loan-edit:T02'].values,correction.loan);
   await select('T02');await action('loan-edit');assert.equal(await openDialogs(),1);for(const[k,v]of Object.entries(correction.loan))assert.equal(await page.locator('[name="'+k+'"]').inputValue(),v);await submit();await detailFocus('loan-edit');const reapplied=await exported('loan-correction-reapplied');assert.deepEqual(reapplied.data.tools,correctedLoan.data.tools);assert.deepEqual(reapplied.data.drafts,originalDrafts);await page.setViewportSize({width:1440,height:900});return{first:correctedLoan.path,undo:undone.path,reapplied:reapplied.path,started:tool(reapplied.data,'T02').loan.started,history:tool(reapplied.data,'T02').history};
  });
  await test('reservation correction preserves ID, created date, order and adjacent reservation draft',async()=>{
   const before=await exported('before-reservation-correction');await action('reservation-edit','Q03');await fillFields(correction.reservation);await submit();await detailFocus('reservation-edit','Q03');correctedReservation=await exported('after-reservation-correction');assert.deepEqual(correctedReservation.data.tools,expectedTools(before.data,'T02',t=>Object.assign(t.queue.find(q=>q.id==='Q03'),correction.reservation)));assert.deepEqual(correctedReservation.data.drafts,originalDrafts);
   await action('reservation-edit','Q02');await fillFields(correction.neighboringReservationDraft);await closeEditor();const withNeighbor=await exported('neighbor-reservation-draft');await action('reservation-edit','Q03');await fill('contact',correction.reservation.contact+'，請先按門鈴');await submit();const after=await exported('reservation-edit-with-neighbor');assert.deepEqual(after.data.drafts,withNeighbor.data.drafts);assert.deepEqual(after.data.tools,expectedTools(withNeighbor.data,'T02',t=>t.queue[1].contact=correction.reservation.contact+'，請先按門鈴'));assert.deepEqual(tool(after.data,'T02').queue.map(q=>q.id),['Q02','Q03']);await snap('corrected-reservation-desktop');return{before:before.path,corrected:correctedReservation.path,neighbor:withNeighbor.path,after:after.path,queue:tool(after.data,'T02').queue,history:tool(after.data,'T02').history};
  });
  await test('phone single-layer forms return to exact origin and preserve adjacent drafts',async()=>{
   await page.setViewportSize({width:390,height:844});const outcomes=[];
   for(const spec of [{mode:'reserve',field:'person',value:inputs.unfinishedInput.person},{mode:'edit',field:'note',value:'\n尚未完成的工具提醒。\n請保留這份相鄰草稿。'},{mode:'loan-edit',field:'contact',value:correction.loan.contact+'（待確認）'},{mode:'reservation-edit',reservation:'Q03',field:'note',value:correction.reservation.note+'\n電話確認尚未完成。'}]){
    await select('T02');await action(spec.mode,spec.reservation);assert.equal(await openDialogs(),1);await fill(spec.field,spec.value);await snap('single-layer-'+spec.mode);await closeEditor();const back=await detailFocus(spec.mode,spec.reservation);assert.equal(await openDialogs(),1);await action(spec.mode,spec.reservation);assert.equal(await page.locator('[name="'+spec.field+'"]').inputValue(),spec.value);await page.keyboard.press('Escape');await page.locator('#editor').waitFor({state:'hidden'});const escape=await detailFocus(spec.mode,spec.reservation);await closeDetail();const row=await focus();assert.equal(row.select,'T02');await reload();await select('T02');await action(spec.mode,spec.reservation);assert.equal(await page.locator('[name="'+spec.field+'"]').inputValue(),spec.value);assert.equal(await openDialogs(),1);await closeEditor();await closeDetail();outcomes.push({mode:spec.mode,reservation:spec.reservation||null,back,escape,row,reloadedValue:spec.value});
   }
   const b=await exported('all-adjacent-phone-drafts');assert.deepEqual(b.data.drafts['reserve:T06'],originalDrafts['reserve:T06']);assert.deepEqual(b.data.drafts['new:new'],originalDrafts['new:new']);assert.deepEqual(b.data.drafts['reservation-edit:T02:Q02'].values,correction.neighboringReservationDraft);return{outcomes,native:b.path,draftKeys:Object.keys(b.data.drafts)};
  });
  await test('200 percent phone correction controls save in root and fixed-root modes',async()=>{
   await page.setViewportSize({width:390,height:480});const outcomes=[];
   for(const includeRoot of [true,false])for(const mode of ['loan-edit','reservation-edit']){
    await select('T02');await action(mode,mode==='reservation-edit'?'Q03':null);const values=mode==='loan-edit'?correction.loan:correction.reservation;await fillFields(values);
    const before=await page.evaluate(enlargeText,{factor:2,includeRoot}),controls=[];
    for(const selector of (mode==='loan-edit'?['[name=person]','[name=contact]','[name=location]','[name=due]','[name=note]']:['[name=person]','[name=contact]','[name=note]']).map(x=>'#operation-form '+x).concat(['#close-editor','#discard-draft','#operation-form button[type=submit]'])){
     await page.locator(selector).scrollIntoViewIfNeeded();const bounds=await page.evaluate(measureWorkspace,{workspace:selector});assert.equal(bounds.workspace.hitTest.reachablePercent,100,mode+' '+selector+' reachability');controls.push({selector,bounds});if(selector.includes('[name='))await page.locator(selector).click();
    }
    const label=(includeRoot?'root':'fixed-root')+'-'+mode;await snap('text-2x-'+label);await submit();await detailFocus(mode,mode==='reservation-edit'?'Q03':null);const after=await page.evaluate(observeEnlargedText,'saved-'+label);await page.evaluate(restoreText);await closeDetail();const b=await exported('text-2x-'+label);const record=mode==='loan-edit'?tool(b.data,'T02').loan:tool(b.data,'T02').queue[1];for(const[k,v]of Object.entries(values))assert.equal(record[k],v);assert.deepEqual(b.data.drafts['reserve:T06'],originalDrafts['reserve:T06']);assert.deepEqual(b.data.drafts['reservation-edit:T02:Q02'].values,correction.neighboringReservationDraft);await save('text-2x-'+label+'.json',{before,after,controls,native:b.path});outcomes.push({mode,includeRoot,controls:controls.map(x=>({selector:x.selector,reachablePercent:x.bounds.workspace.hitTest.reachablePercent})),fontMismatchCount:before.fontMismatchCount,appearanceMismatchCount:before.appearanceMismatchCount,native:b.path});
   }
   await page.setViewportSize({width:390,height:844});return outcomes;
  });
  await test('offline reload and direct reservation correction preserve order and drafts',async()=>{
   const before=await exported('before-offline');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await reload();await select('T02');await action('reservation-edit','Q03');await fill('note',correction.offlineReservationNote);await submit();await snap('offline-corrected-phone');const after=await exported('offline-corrected');assert.deepEqual(after.data.tools,expectedTools(before.data,'T02',t=>t.queue[1].note=correction.offlineReservationNote));assert.deepEqual(after.data.drafts,before.data.drafts);await reload();const reloaded=await exported('offline-reloaded');assert.deepEqual(reloaded.data.tools,after.data.tools);assert.deepEqual(reloaded.data.drafts,after.data.drafts);return{before:before.path,after:after.path,reloaded:reloaded.path,queueIds:tool(after.data,'T02').queue.map(q=>q.id)};
  });
  await test('native export into empty workspace, exact restore and next loan correction',async()=>{
   await context.setOffline(false);await page.setViewportSize({width:1440,height:900});const backup=await exported('full-backup-before-clear');await openMenu();await page.locator('#clear').click();await page.locator('#confirm-simple').click();await page.reload();await page.getByText('還沒有工具',{exact:true}).waitFor();const empty=await exported('genuinely-empty');assert.deepEqual(empty.data.tools,[]);assert.deepEqual(empty.data.drafts,{});assert.equal(empty.data.undo,undefined);await snap('genuinely-empty');await importFile(backup.path);const restored=await exported('restored-exact');assert.equal(restored.bytes,backup.bytes);await select('T02');await action('loan-edit');await fill('contact',correction.finalContact);await submit();await reload();const after=await exported('restored-next-correction');assert.deepEqual(after.data.tools,expectedTools(backup.data,'T02',t=>t.loan.contact=correction.finalContact));assert.deepEqual(after.data.drafts,backup.data.drafts);return{backup:backup.path,empty:empty.path,restored:restored.path,exactBytes:true,next:after.path,neighborDraftsPreserved:true};
  });
  await test('native import with an existing loan ID retains that ID during direct correction',async()=>{
   const before=await exported('before-id-input'),input=structuredClone(before.data);tool(input,'T02').loan.id='LN-2026-1204-T02';const path=resolve(out,'native-input-with-existing-loan-id.json');await save('native-input-with-existing-loan-id.json',input);await importFile(path);await select('T02');await action('loan-edit');await fill('location','共學教室 · 北側工具架');await submit();const after=await exported('existing-loan-id-corrected');assert.deepEqual(after.data.tools,expectedTools(input,'T02',t=>t.loan.location='共學教室 · 北側工具架'));assert.deepEqual(after.data.drafts,input.drafts);assert.equal(tool(after.data,'T02').loan.id,'LN-2026-1204-T02');return{nativeInput:path,nativeOutput:after.path,id:tool(after.data,'T02').loan.id,started:tool(after.data,'T02').loan.started,historyUnchanged:true,originalFixtureLoanHasSeparateId:false};
  });
 }
 await save('final-ui.txt',await page.locator('body').innerText());await save('final-audit-summary.json',await audit('final-audit'));
}catch(e){console.error(e.stack);if(!results.some(r=>r.status==='failed'))results.push({name:'runner',status:'failed',error:e.stack})}
finally{await save('results.json',{version,run,source:base,results,pageErrors:errors,metrics});await context?.close().catch(()=>{});if(server)await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true});console.log(JSON.stringify({out,passed:results.filter(r=>r.status==='passed').length,observed:results.filter(r=>r.status==='observed').length,failed:results.filter(r=>r.status==='failed').length,pageErrors:errors}));if(results.some(r=>r.status==='failed')||errors.length)process.exitCode=1}
