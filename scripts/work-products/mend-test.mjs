import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,extname,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve(process.env.WORK_PRODUCTS_OUTPUT_DIR||'.artifacts/work-products','mend');await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{let file=resolve(root,'.'+new URL(req.url,'http://x').pathname);if((await stat(file)).isDirectory())file+='/index.html';const b=await readFile(file);res.writeHead(200,{'Content-Type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'}[extname(file)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=(process.env.WORK_PRODUCTS_ORIGIN||'http://127.0.0.1:'+server.address().port).replace(/\/$/,'')+'/apps/mend/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});const results=[];
// The visible note precedes its editing instruction in the button's accessible name.
// Its title identifies the session even when the handover text changes in another tab.
const action=(page,name)=>name.startsWith('Edit notes for ')
  ? page.getByRole('button',{name:/^.+ — Edit notes for .+$/s}).and(page.getByTitle(name,{exact:true}))
  : page.getByRole('button',{name,exact:true});

try{
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<600}),p=await context.newPage();p.setDefaultTimeout(7000);
 const press=async(page,name)=>{
  const el=action(page,name);await (width<600?el.tap():el.click());
  if(['Save','Save note','Open workspace'].includes(name))await page.getByRole('dialog').waitFor({state:'hidden'});
 };
 const files=async page=>{const menu=page.locator('header details');if(!await menu.evaluate(e=>e.open))await page.locator('summary[aria-label="Files"]').click();};
 const download=async(page,name,file)=>{await files(page);const [d]=await Promise.all([page.waitForEvent('download'),press(page,name)]);const dest=out+'/'+width+'-'+file;await d.saveAs(dest);return dest;};
 const r={width,height,errors:[]};p.on('pageerror',e=>r.errors.push(e.message));
 await p.goto(url);const original=JSON.parse(await readFile(await download(p,'Save workspace (.json)','original.json'),'utf8'));
 await press(p,'Edit Toasters & kettles');await press(p,'Move session to 11:30 AM–12:45 PM');await press(p,'Save');await p.getByRole('button',{name:'Overlaps 1',exact:true}).waitFor();
 if(await p.getByRole('button',{name:'Notes for Clothes worth keeping',exact:true}).isVisible())await press(p,'Notes for Clothes worth keeping');await press(p,'Edit notes for Clothes worth keeping');await p.getByLabel('Handover notes',{exact:true}).fill('Keep the blue thread for Ada. 交班草稿');await press(p,'Close notes');await p.getByLabel('Filter by volunteer',{exact:true}).selectOption('p1');await p.reload();
 const reloaded=JSON.parse(await readFile(await download(p,'Save workspace (.json)','reloaded.json'),'utf8'));
 const savedUrl=p.url();
 await p.close();
 const reopened=await context.newPage();reopened.setDefaultTimeout(7000);reopened.on('pageerror',e=>r.errors.push(e.message));
 await reopened.goto(savedUrl);
 const path=await download(reopened,'Save workspace (.json)','edited.json'),data=JSON.parse(await readFile(path,'utf8'));
 assert.deepEqual(data,reloaded);
 const restoredBrowser=await browser.newContext({viewport:{width,height},hasTouch:width<600,storageState:await context.storageState({indexedDB:true})});
 const tab=await restoredBrowser.newPage();tab.setDefaultTimeout(7000);tab.on('pageerror',e=>r.errors.push(e.message));
 await tab.goto(savedUrl);
 await press(tab,'Resume 1 draft');
 assert.equal(await tab.locator('#note-text').inputValue(),'Keep the blue thread for Ada. 交班草稿');
 await restoredBrowser.close();
 assert.equal(data.sessions.find(s=>s.id==='s1').start,'11:30');assert.equal(data.sessions.find(s=>s.id==='s1').end,'12:45');assert.deepEqual(data.noteDrafts,[['s2','Keep the blue thread for Ada. 交班草稿']]);assert.equal(data.view.volunteer,'p1');if(width<600)assert(data.view.openNotes.includes('s2'));assert.equal(data.sessions.length,6);
 const fresh=await browser.newContext({viewport:{width,height},hasTouch:width<600});let q=await fresh.newPage();q.setDefaultTimeout(7000);q.on('pageerror',e=>r.errors.push(e.message));await q.goto(url);await files(q);
 const [chooser]=await Promise.all([q.waitForEvent('filechooser'),press(q,'Open workspace…')]);await chooser.setFiles(path);await q.locator('#workspace-open:enabled').waitFor();
 const preview=await q.locator('#workspace-message').innerText();
 for(const detail of [width+'-edited.json','6 sessions','6/6 covered','1 overlap','1 draft','Clothes worth keeping','undo history'])assert(preview.includes(detail),detail);
 await press(q,'Open workspace');
 assert.equal(await q.getByLabel('Filter by volunteer',{exact:true}).inputValue(),'p1');
 await press(q,'Overlaps 1');await q.reload();
 const importedUrl=q.url();
 await q.close();
 q=await fresh.newPage();q.setDefaultTimeout(7000);q.on('pageerror',e=>r.errors.push(e.message));await q.goto(importedUrl);
 assert.equal(await q.getByRole('button',{name:'Resume draft for Clothes worth keeping',exact:true}).count(),0);
 await press(q,'Resume 1 draft');assert.equal(await q.getByLabel('Handover notes',{exact:true}).inputValue(),'Keep the blue thread for Ada. 交班草稿');
 await press(q,'Close notes');assert.equal(await q.getByLabel('Filter by volunteer',{exact:true}).inputValue(),'p1');
 assert.equal(await q.locator('#conflict-filter').getAttribute('aria-pressed'),'true');
 await press(q,'Overlaps 1');if(!await action(q,'Edit notes for Clothes worth keeping').isVisible())await press(q,'Notes for Clothes worth keeping');await press(q,'Edit notes for Clothes worth keeping');assert.equal(await q.getByLabel('Handover notes',{exact:true}).inputValue(),'Keep the blue thread for Ada. 交班草稿');await press(q,'Save note');await press(q,'Undo last change');await press(q,'Undo last change');await q.reload();
 const restored=JSON.parse(await readFile(await download(q,'Save workspace (.json)','restored.json'),'utf8'));assert.deepEqual(restored.sessions,original.sessions);assert.deepEqual(restored.history,original.history);assert.equal(restored.noteDrafts.length,0);assert.deepEqual(restored.view,data.view);
 const csv=await download(q,'Spreadsheet (.csv)','schedule.csv'),html=await download(q,'Shareable schedule (.html)','schedule.html');
 const share=await fresh.newPage();await share.goto(pathToFileURL(html).href);assert.equal(await share.locator('article').count(),6);await share.getByRole('heading',{name:'Toasters & kettles',exact:true}).waitFor();assert((await share.locator('body').innerText()).includes('Bring the multimeter and spare fuses.'));await share.screenshot({path:out+'/'+width+'-shared.jpg',quality:80});
 await q.screenshot({path:out+'/'+width+'-restored.jpg',quality:80});assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(r.errors,[]);
 r.passed=true;r.csv=basename(csv);r.html=basename(html);r.checks=['Moved session removes one overlap','Unfinished handover note and filter survive reload, tab closure and restored browser storage','Preview identifies the file, session, coverage, overlaps, draft and replaced undo history','Editable workspace opens in a clean browser and survives closing the receiving tab','Header resumes a hidden note while retaining the volunteer and overlap filters','Finish transferred note, undo it and undo schedule; all six original sessions and history restored','CSV and standalone HTML download; second browser reads six complete sessions'];
 r.multitab=[];
 for(const reverse of [false,true]){
  const shared=await browser.newContext({viewport:{width,height},hasTouch:width<600});
  const tabs=[await shared.newPage(),await shared.newPage()];for(const tab of tabs){tab.setDefaultTimeout(7000);await tab.goto(url)}
  for(const i of reverse?[1,0]:[0,1]){
   const tab=tabs[i];
   if(i===0){
    const expand=tab.getByRole('button',{name:'Notes for Toasters & kettles',exact:true});if(await expand.isVisible())await press(tab,'Notes for Toasters & kettles');
    await press(tab,'Edit notes for Toasters & kettles');await tab.getByLabel('Handover notes',{exact:true}).fill('Keep the blue key. 保留便箋');await press(tab,'Close notes');
   }else{await press(tab,'Edit Bikes back on the road');await tab.getByLabel('Ends',{exact:true}).fill('12:23');await press(tab,'Close editor and keep draft')}
   await tab.close();
  }
  const next=await shared.newPage();next.setDefaultTimeout(7000);await next.goto(url);
  await next.getByRole('button',{name:'Resume 2 drafts',exact:true}).waitFor();
  const both=JSON.parse(await readFile(await download(next,'Save workspace (.json)','two-tabs-'+reverse+'.json'),'utf8'));
  assert.deepEqual(both.sessions,original.sessions);assert.deepEqual(both.history,original.history);
  assert.deepEqual(both.noteDrafts,[['s1','Keep the blue key. 保留便箋']]);assert.equal(both.sessionDrafts.find(([id])=>id==='s3')[1].end,'12:23');
  await press(next,'Resume draft for Bikes back on the road');await press(next,'Discard');await next.reload();
  const discarded=JSON.parse(await readFile(await download(next,'Save workspace (.json)','discard-'+reverse+'.json'),'utf8'));
  assert.deepEqual(discarded.sessions,original.sessions);assert.deepEqual(discarded.history,original.history);assert.deepEqual(discarded.noteDrafts,both.noteDrafts);assert.deepEqual(discarded.sessionDrafts,[]);
  await press(next,'Resume 1 draft');await press(next,'Discard');await next.reload();
  const noDrafts=JSON.parse(await readFile(await download(next,'Save workspace (.json)','discard-note-'+reverse+'.json'),'utf8'));
  assert.deepEqual(noDrafts.sessions,original.sessions);assert.deepEqual(noDrafts.history,original.history);assert.deepEqual(noDrafts.noteDrafts,[]);assert.deepEqual(noDrafts.sessionDrafts,[]);
  r.multitab.push({reverse,bothDraftsPreserved:true,discardOnlySelected:true,explicitNoteDiscard:true});await shared.close();
 }
 r.checks.push('Two original tabs preserve different drafts in both writing orders; Discard removes only the selected session draft and keeps the other note, original records and history');
 r.formalMultitab=[];
 for(const [caseName,edits] of [
  ['note-shift',[['note','s1','Keep both saved changes. 便箋'],['shift','s3','12:23']]],
  ['shift-note',[['shift','s3','12:23'],['note','s1','Keep both saved changes. 便箋']]],
  ['two-notes',[['note','s1','First saved handover'],['note','s4','Second saved handover']]],
  ['two-shifts',[['shift','s3','12:23'],['shift','s5','14:37']]],
  ['one-record-note-shift',[['note','s3','Keep the blue pump. 新便箋'],['shift','s3','12:23']]],
  ['one-record-shift-note',[['shift','s3','12:23'],['note','s3','Keep the blue pump. 新便箋']]]
 ]){
  const shared=await browser.newContext({viewport:{width,height},hasTouch:width<600}),tabs=[await shared.newPage(),await shared.newPage()];
  for(const tab of tabs){tab.setDefaultTimeout(7000);await tab.goto(url)}
  for(const [i,[kind,id,value]] of edits.entries()){
   const tab=tabs[i],title=original.sessions.find(s=>s.id===id).title;
   if(kind==='note'){
    const expand=tab.getByRole('button',{name:'Notes for '+title,exact:true});if(await expand.isVisible())await press(tab,'Notes for '+title);
    await press(tab,'Edit notes for '+title);
   }else await press(tab,'Edit '+title);
  }
  for(const [i,[kind,id,value]] of edits.entries())await tabs[i].getByLabel(kind==='note'?'Handover notes':'Ends',{exact:true}).fill(value);
  // Both editors predate both writes. Save the first tab, then the second.
  for(const [i,[kind]] of edits.entries())await press(tabs[i],kind==='note'?'Save note':'Save');
  const third=await shared.newPage();third.setDefaultTimeout(7000);await third.goto(url);
  const saved=JSON.parse(await readFile(await download(third,'Save workspace (.json)',caseName+'-saved.json'),'utf8'));
  const expected=structuredClone(original.sessions);for(const [kind,id,value] of edits)expected.find(s=>s.id===id)[kind==='note'?'notes':'end']=value;
  assert.deepEqual(saved.sessions,expected);assert.equal(saved.history.length,original.history.length+2);assert.deepEqual(saved.history.slice(0,original.history.length),original.history);
  assert.deepEqual(saved.sessionDrafts,[]);assert.deepEqual(saved.noteDrafts,[]);
  const older=JSON.parse(await readFile(await download(tabs[0],'Save workspace (.json)',caseName+'-older-tab.json'),'utf8'));assert.deepEqual(older.sessions,saved.sessions);assert.deepEqual(older.history,saved.history);
  await press(third,'Undo last change');
  const once=JSON.parse(await readFile(await download(third,'Save workspace (.json)',caseName+'-undo-one.json'),'utf8'));
  const first=structuredClone(original.sessions),[firstKind,firstId,firstValue]=edits[0];first.find(s=>s.id===firstId)[firstKind==='note'?'notes':'end']=firstValue;
  assert.deepEqual(once.sessions,first);assert.equal(once.history.length,original.history.length+1);
  await press(tabs[0],'Undo last change');
  const twice=JSON.parse(await readFile(await download(tabs[1],'Save workspace (.json)',caseName+'-undo-two.json'),'utf8'));
  assert.deepEqual(twice.sessions,original.sessions);assert.deepEqual(twice.history,original.history);
  r.formalMultitab.push({caseName,bothSaved:true,historyPreserved:true,undoAcrossTabs:true});await shared.close();
 }
 r.checks.push('Two pre-opened editors save different records without losing either change; mixed and same-kind edits retain both history entries, and Undo from different tabs restores one change at a time');
 if(width===1440){
  const c=await browser.newContext({viewport:{width,height}}),pages=await Promise.all([0,1,2].map(()=>c.newPage())),[a,b,z]=pages;
  for(const page of pages){page.setDefaultTimeout(7000);page.on('pageerror',e=>r.errors.push(e.message));await page.goto(url)}
  const get=async(page,id)=>JSON.parse(await readFile(await download(page,'Save workspace (.json)',id+'.json'),'utf8'));
  const button=(page,name)=>page.getByRole('button',{name,exact:true});
  const chairs=original.sessions.find(s=>s.id==='s4');
  const withEdit=(rows,id,patch)=>rows.map(s=>s.id===id?{...s,...patch}:s);
  r.adjacentSaves=[];
  for(const [input,id] of [['click','s4'],['Enter','s5'],['Enter','s4'],['click','s5']]){
   const name='adjacent-'+input+'-'+id,start='12:33',notes='  相鄰儲存 2\n  café  ';
   await press(a,'Edit '+chairs.title);
   await press(b,'Edit notes for '+original.sessions.find(s=>s.id===id).title);
   await Promise.all([a.getByLabel('Starts',{exact:true}).fill(start),b.getByLabel('Handover notes',{exact:true}).fill(notes)]);
   await button(z,'Resume 2 drafts').waitFor();
   assert.deepEqual(await get(z,name+'-ready'),{...original,sessionDrafts:[['s4',{start}]],noteDrafts:[[id,notes]]});
   const targets=[button(a,'Save'),button(b,'Save note')];
   if(input==='click'){
    const positions=await Promise.all(targets.map(t=>t.boundingBox()));
    const centers=positions.map(box=>[box.x+box.width/2,box.y+box.height/2]);
    await Promise.all(centers.map((xy,i)=>pages[i].mouse.move(...xy)));
    await Promise.all(centers.map((xy,i)=>pages[i].mouse.click(...xy)));
   }else{
    await Promise.all(targets.map(t=>t.focus()));
    await Promise.all([b.keyboard.press('Enter'),a.keyboard.press('Enter')]);
   }
   await Promise.all([a,b].map(page=>page.getByRole('dialog').waitFor({state:'hidden'})));
   const saved=await Promise.all(pages.map((page,i)=>get(page,name+'-saved-'+i)));
   const timeOnly=withEdit(original.sessions,'s4',{start}),noteOnly=withEdit(original.sessions,id,{notes});
   const first=saved[0].history.at(-1).find(s=>s.id==='s4').start===start?timeOnly:noteOnly;
   const history=[...original.history,original.sessions];
   for(const file of saved)assert.deepEqual(file,{...original,sessions:withEdit(timeOnly,id,{notes}),history:[...history,first]});
   await press(z,'Undo last change');assert.deepEqual(await get(a,name+'-undo1'),{...original,sessions:first,history});
   await press(b,'Undo last change');assert.deepEqual(await get(z,name+'-undo2'),original);
   r.adjacentSaves.push({input,id,passed:true});
  }
  await press(a,'Edit '+chairs.title);await a.locator('#session-details summary').click();
  await a.getByLabel('Session notes',{exact:true}).fill('HOLD');
  for(const text of ['HOLD','FINAL']){
   await press(b,'Edit notes for '+chairs.title);await b.getByLabel('Handover notes',{exact:true}).fill(text);await press(b,'Save note');
  }
  assert.equal(await a.getByLabel('Session notes',{exact:true}).inputValue(),'FINAL');
  await press(a,'Save');
  const held=withEdit(original.sessions,'s4',{notes:'HOLD'}),history=[...original.history,original.sessions];
  assert.deepEqual(await get(z,'synced-no-edit'),{...original,sessions:withEdit(held,'s4',{notes:'FINAL'}),history:[...history,held]});
  await press(b,'Undo last change');assert.deepEqual(await get(a,'synced-first-undo'),{...original,sessions:held,history});
  await press(a,'Edit '+chairs.title);await a.locator('#session-details summary').click();
  await a.locator('#title').fill('  Repaired chairs  ');await button(a,'Save').click();await a.reload();
  assert.deepEqual(await get(a,'immediate-reload'),{...original,sessions:withEdit(held,'s4',{title:'Repaired chairs'}),history:[...history,held]});
  assert.deepEqual(r.errors,[]);await c.close();
  r.checks.push('Adjacent mouse and Enter submissions preserve both saves and both undo steps on the same or different sessions. Saving an already synced form adds no undo step.');
 }
 if(width===1440){
  r.sharedSessionDrafts=[];
  for(const action of ['close','save','discard','revert']){
   const c=await browser.newContext({viewport:{width,height}}),pages=await Promise.all([0,1,2].map(()=>c.newPage())),[a,b,z]=pages;
   for(const page of pages){page.setDefaultTimeout(7000);page.on('pageerror',e=>r.errors.push(e.message));await page.goto(url)}
   const get=async suffix=>JSON.parse(await readFile(await download(z,'Save workspace (.json)','shared-fields-'+action+'-'+suffix+'.json'),'utf8'));
   await Promise.all([press(a,'Edit Toasters & kettles'),press(b,'Edit Toasters & kettles')]);await b.locator('#session-details summary').click();
   await a.getByLabel('Starts',{exact:true}).fill('09:14');await a.keyboard.press('Tab');
   await b.getByLabel('Workbench',{exact:true}).fill('Bench B');await b.keyboard.press('Tab');
   assert.deepEqual(await get('pending'),{...original,sessionDrafts:[['s1',{start:'09:14',station:'Bench B'}]]});
   const expected=structuredClone(original),draft={start:'09:14',station:'Bench B'};
   if(action==='save'){await press(b,'Save');expected.history.push(original.sessions);expected.sessions.find(s=>s.id==='s1').station='Bench B';delete draft.station}
   if(action==='discard'){await press(a,'Discard');await a.getByRole('dialog').waitFor({state:'hidden'});delete draft.start}
   if(action==='revert'){await a.getByLabel('Starts',{exact:true}).fill('09:30');await a.keyboard.press('Tab');delete draft.start}
   for(const page of [a,b])if(await page.locator('#editor').isVisible()){await press(page,'Close editor and keep draft');await page.getByRole('dialog').waitFor({state:'hidden'})}
   await z.reload();assert.deepEqual(await get('reopened'),{...expected,sessionDrafts:[['s1',draft]]});
   await press(z,'Resume draft for Toasters & kettles');
   assert.equal(await z.getByLabel('Starts',{exact:true}).inputValue(),draft.start||'09:30');
   if(!await z.getByLabel('Workbench',{exact:true}).isVisible())await z.locator('#session-details summary').click();
   assert.equal(await z.getByLabel('Workbench',{exact:true}).inputValue(),'Bench B');
   await press(z,'Save');const final=structuredClone(expected);final.history.push(expected.sessions);Object.assign(final.sessions.find(s=>s.id==='s1'),draft);
   assert.deepEqual(await get('saved'),final);r.sharedSessionDrafts.push({action,passed:true});await c.close();
  }
  r.checks.push('Different unfinished fields in two editors of the same session survive close, one save, one discard and returning a field to its original value.');
  r.resumedFields=[];
  for(const mode of ['discard','revert','edit-again','note-discard','note-edit-again','note-replace','retype','note-retype']){
   const c=await browser.newContext({viewport:{width,height}}),pages=await Promise.all([0,1,2].map(()=>c.newPage())),[a,b,z]=pages;
   for(const page of pages){page.setDefaultTimeout(7000);page.on('pageerror',e=>r.errors.push(e.message));await page.goto(url)}
   const get=async suffix=>JSON.parse(await readFile(await download(z,'Save workspace (.json)','resumed-'+mode+'-'+suffix+'.json'),'utf8'));
   const session=original.sessions.find(s=>s.id==='s1'),note=mode.startsWith('note-'),edited=mode.endsWith('edit-again')||mode==='note-replace';
   const draft='HOLD\n交接',local='  桌 7\n  café  ',field=note?'Handover notes':'Session notes';
   const enter=(page,label,value)=>page.getByLabel(label,{exact:true}).fill(value);
   const text=page=>page.getByLabel(field,{exact:true});
   if(mode.endsWith('retype')){
    const current=structuredClone(original);
    for(const notes of [draft,'FINAL']){
     await press(b,'Edit notes for '+session.title);await enter(b,'Handover notes',notes);await press(b,'Save note');
     current.history.push(structuredClone(current.sessions));current.sessions.find(s=>s.id===session.id).notes=notes;
    }
    await press(a,(note?'Edit notes for ':'Edit ')+session.title);
    if(!note)await a.locator('#session-details summary').click();
    assert.equal(await text(a).inputValue(),'FINAL');await text(a).fill(draft);
    await press(b,'Resume 1 draft');assert.equal(await text(b).inputValue(),draft);await text(b).fill(local);
    await press(b,'Discard');await b.getByRole('dialog').waitFor({state:'hidden'});
    assert.deepEqual(await get('withdrawn'),current);assert.equal(await text(a).inputValue(),draft);
    await press(a,note?'Save note':'Save');
    const saved=structuredClone(current);saved.history.push(current.sessions);saved.sessions.find(s=>s.id===session.id).notes=draft;
    assert.deepEqual(await get('saved'),saved);await press(a,'Undo last change');assert.deepEqual(await get('undo'),current);
    r.resumedFields.push({mode,passed:true});await c.close();continue;
   }
   await press(a,(note?'Edit notes for ':'Edit ')+session.title);
   if(!note){await enter(a,'Starts','09:15');await a.locator('#session-details summary').click()}
   await text(a).fill(draft);
   const pending=note?{noteDrafts:[['s1',draft]]}:{sessionDrafts:[['s1',{start:'09:15',notes:draft}]]};
   assert.deepEqual(await get('first'),{...original,...pending});
   await press(b,'Resume 1 draft');assert.equal(await text(b).inputValue(),draft);
   if(!note){assert.equal(await b.locator('#start').inputValue(),'09:15');await enter(b,'Workbench','Bench B')}
   if(mode==='note-replace'){
    await press(a,'Close notes');await a.getByRole('dialog').waitFor({state:'hidden'});await press(a,'Resume 1 draft');
   }
   if(edited)await text(b).fill(local);
   if(mode==='revert'){
    await enter(a,'Starts',session.start);await text(a).fill(session.notes);await press(a,'Close editor and keep draft');
   }else await press(a,'Discard');
   await a.getByRole('dialog').waitFor({state:'hidden'});
   const patch={...(!note?{station:'Bench B'}:{}),...(edited?{notes:local}:{})};
   const remaining=note?{noteDrafts:edited?[['s1',local]]:[]}:{sessionDrafts:[['s1',patch]]};
   assert.deepEqual(await get('withdrawn'),{...original,...remaining});
   if(!note)assert.equal(await b.locator('#start').inputValue(),session.start);
   assert.equal(await text(b).inputValue(),edited?local:session.notes);
   await press(b,note?'Save note':'Save');
   const expected=structuredClone(original);
   if(Object.keys(patch).length){expected.history.push(original.sessions);Object.assign(expected.sessions.find(s=>s.id==='s1'),patch)}
   await z.reload();assert.deepEqual(await get('saved'),expected);
   if(Object.keys(patch).length){await press(b,'Undo last change');assert.deepEqual(await get('undo'),original)}
   r.resumedFields.push({mode,passed:true});await c.close();
  }
  assert.deepEqual(r.errors,[]);
  r.checks.push('Resumed fields follow a discard or a return to the saved value. Later input in the receiving tab stays in its draft and saves independently.');
 }
 if(width===320){
  const title='Chairs, stools & small fixes',hold='HOLD / 保留獨立便箋';r.draftChoices=[];
  const note=async p=>{if(!await action(p,'Edit notes for '+title).isVisible())await press(p,'Notes for '+title);await press(p,'Edit notes for '+title)};
  for(const mode of ['discard-shift','close-then-discard-note','save-shift']){
   const c=await browser.newContext({viewport:{width,height},hasTouch:true}),a=await c.newPage(),b=await c.newPage();for(const page of [a,b]){page.setDefaultTimeout(7000);await page.goto(url)}
   await press(a,'Edit '+title);await note(b);await a.getByLabel('Starts',{exact:true}).fill('12:38');await b.getByLabel('Handover notes',{exact:true}).fill(hold);
   const slot=await a.locator('#use-slot').boundingBox(),ends=await a.locator('label[for=end]').boundingBox(),startBox=await a.locator('#start').boundingBox(),endBox=await a.locator('#end').boundingBox();assert(slot.x+slot.width<=ends.x);assert(Math.abs(startBox.y-endBox.y)<1);
   await press(a,'Close editor and keep draft');await b.keyboard.press('Escape');
   const v=await c.newPage();v.setDefaultTimeout(7000);await v.goto(url);await v.getByRole('button',{name:'Resume 2 drafts',exact:true}).waitFor();
   const get=async suffix=>JSON.parse(await readFile(await download(v,'Save workspace (.json)',mode+'-'+suffix+'.json'),'utf8'));
   const both=await get('both');assert.deepEqual(both.noteDrafts,[['s4',hold]]);assert.deepEqual(both.sessionDrafts,[['s4',{start:'12:38'}]]);assert.deepEqual(both.sessions,original.sessions);
   await press(v,'Resume draft for '+title);
   if(mode==='discard-shift'){
    await press(v,'Discard');const d=await get('discarded');assert.deepEqual(d.noteDrafts,both.noteDrafts);assert.deepEqual(d.sessionDrafts,[]);assert.deepEqual(d.sessions,original.sessions);assert.deepEqual(d.history,original.history);
    await press(v,'Edit '+title);await v.getByLabel('Starts',{exact:true}).fill('12:41');await press(v,'Close editor and keep draft');const reopened=await get('note-first-time-draft');assert.deepEqual(reopened.noteDrafts,both.noteDrafts);assert.deepEqual(reopened.sessionDrafts,[['s4',{start:'12:41'}]]);
   }else if(mode==='close-then-discard-note'){
    await v.keyboard.press('Escape');const kept=await get('closed');assert.deepEqual(kept.noteDrafts,both.noteDrafts);assert.deepEqual(kept.sessionDrafts,both.sessionDrafts);
    await note(v);await press(v,'Discard');await press(v,'Resume draft for '+title);await press(v,'Save');const d=await get('saved');const expected=structuredClone(original.sessions);expected.find(s=>s.id==='s4').start='12:38';assert.deepEqual(d.sessions,expected);assert.deepEqual(d.noteDrafts,[]);assert.deepEqual(d.sessionDrafts,[]);
   }else{
    await press(v,'Save');const d=await get('saved');assert.deepEqual(d.noteDrafts,both.noteDrafts);assert.deepEqual(d.sessionDrafts,[]);assert.equal(d.sessions.find(s=>s.id==='s4').notes,original.sessions.find(s=>s.id==='s4').notes);
    await note(v);assert.equal(await v.getByLabel('Handover notes',{exact:true}).inputValue(),hold);await press(v,'Save note');await press(v,'Undo last change');await press(v,'Undo last change');const restored=await get('restored');assert.deepEqual(restored.sessions,original.sessions);assert.deepEqual(restored.history,original.history);
   }
   r.draftChoices.push({mode,passed:true});await c.close();
  }
  r.nestedNotes=[];
  for(const mode of ['discard-temp','discard-reverted','save-session-notes','save-note-first','same-text']){
   const c=await browser.newContext({viewport:{width,height},hasTouch:true}),v=await c.newPage();v.setDefaultTimeout(7000);await v.goto(url);
   const get=async suffix=>JSON.parse(await readFile(await download(v,'Save workspace (.json)',mode+'-'+suffix+'.json'),'utf8'));
   await note(v);await v.getByLabel('Handover notes',{exact:true}).fill(hold);await press(v,'Close notes');
   await press(v,'Edit '+title);await v.getByLabel('Starts',{exact:true}).fill('12:38');await v.locator('#session-details summary').tap();
   await v.getByLabel('Session notes',{exact:true}).fill('TEMP / 班次中的備註');
   if(mode==='discard-reverted')await v.getByLabel('Session notes',{exact:true}).fill(original.sessions.find(s=>s.id==='s4').notes);
   await press(v,'Close editor and keep draft');
   const both=await get('both');assert.deepEqual(both.noteDrafts,[['s4',hold]]);assert.equal(both.sessionDrafts[0][1].start,'12:38');assert.deepEqual(both.sessions,original.sessions);
   if(mode.startsWith('discard')){
    await press(v,'Resume draft for '+title);await press(v,'Discard');await v.reload();const d=await get('discarded');assert.deepEqual(d.noteDrafts,[['s4',hold]]);assert.deepEqual(d.sessionDrafts,[]);assert.deepEqual(d.sessions,original.sessions);assert.deepEqual(d.history,original.history);
   }else if(mode==='save-session-notes'){
    await press(v,'Resume draft for '+title);await press(v,'Save');const d=await get('session-saved');assert.deepEqual(d.noteDrafts,[['s4',hold]]);assert.deepEqual(d.sessionDrafts,[]);assert.equal(d.sessions.find(s=>s.id==='s4').notes,'TEMP / 班次中的備註');
    await note(v);assert.equal(await v.getByLabel('Handover notes',{exact:true}).inputValue(),hold);await press(v,'Save note');await press(v,'Undo last change');await press(v,'Undo last change');const restored=await get('restored');assert.deepEqual(restored.sessions,original.sessions);assert.deepEqual(restored.history,original.history);
   }else{
    await note(v);if(mode==='same-text')await v.getByLabel('Handover notes',{exact:true}).fill('TEMP / 班次中的備註');await press(v,'Save note');const d=await get('note-saved');assert.deepEqual(d.noteDrafts,[]);assert.equal(d.sessionDrafts[0][1].start,'12:38');assert.equal(d.sessionDrafts[0][1].notes,mode==='same-text'?undefined:'TEMP / 班次中的備註');
    await press(v,'Resume draft for '+title);await press(v,'Save');const saved=await get('both-saved');assert.equal(saved.sessions.find(s=>s.id==='s4').notes,'TEMP / 班次中的備註');assert.deepEqual(saved.sessionDrafts,[]);
    await note(v);await v.getByLabel('Handover notes',{exact:true}).fill('NEXT / 下一則');await press(v,'Save note');const next=await get('next');assert.deepEqual(next.sessionDrafts,[]);assert.deepEqual(next.noteDrafts,[]);
    await press(v,'Undo last change');await press(v,'Undo last change');await press(v,'Undo last change');const restored=await get('restored');assert.deepEqual(restored.sessions,original.sessions);assert.deepEqual(restored.history,original.history);
   }
   r.nestedNotes.push({mode,passed:true});await c.close();
  }
  r.liveEditors=[];
  for(const mode of ['session-save','session-change','session-close','session-escape','note-save','different-note']){
   const c=await browser.newContext({viewport:{width,height},hasTouch:true}),a=await c.newPage(),b=await c.newPage(),z=await c.newPage();for(const page of [a,b,z]){page.setDefaultTimeout(7000);await page.goto(url)}
   const sessionNote=async(page,text)=>{await press(page,'Edit '+title);await page.locator('#session-details summary').tap();await page.getByLabel('Session notes',{exact:true}).fill(text);await press(page,'Save')};
   const saveNote=async(page,text)=>{await note(page);await page.getByLabel('Handover notes',{exact:true}).fill(text);await press(page,'Save note')};
   if(mode.startsWith('session')){
    await press(a,'Edit '+title);await a.getByLabel('Starts',{exact:true}).fill('12:38');await a.locator('#session-details summary').tap();await a.getByLabel('Session notes',{exact:true}).fill(hold);
    await saveNote(b,hold);await saveNote(b,'FINAL / 最新便箋');assert.equal(await a.getByLabel('Session notes',{exact:true}).inputValue(),'FINAL / 最新便箋');
    if(mode==='session-change')await a.getByLabel('Starts',{exact:true}).fill('12:39');
    if(mode==='session-close'||mode==='session-escape'){
     if(mode==='session-close')await press(a,'Close editor and keep draft');else await a.keyboard.press('Escape');
     const pending=JSON.parse(await readFile(await download(z,'Save workspace (.json)',mode+'-pending.json'),'utf8'));assert.deepEqual(pending.sessionDrafts,[['s4',{start:'12:38'}]]);assert.deepEqual(pending.noteDrafts,[]);await press(a,'Resume draft for '+title);
    }
    await press(a,'Save');
   }else{
    await note(a);await a.getByLabel('Handover notes',{exact:true}).fill(hold);
    if(mode==='note-save'){
     await sessionNote(b,hold);await sessionNote(b,'FINAL / 最新便箋');assert.equal(await a.getByLabel('Handover notes',{exact:true}).inputValue(),'FINAL / 最新便箋');await press(a,'Save note');
    }else{
     await sessionNote(b,'OTHER / 另一份');assert.equal(await a.getByLabel('Handover notes',{exact:true}).inputValue(),hold);await press(a,'Close notes');
     const pending=JSON.parse(await readFile(await download(z,'Save workspace (.json)',mode+'-pending.json'),'utf8'));assert.deepEqual(pending.noteDrafts,[['s4',hold]]);await note(a);await press(a,'Save note');
    }
   }
   const saved=[];for(const [i,page] of [a,b,z].entries())saved.push(JSON.parse(await readFile(await download(page,'Save workspace (.json)',mode+'-saved-'+i+'.json'),'utf8')));
   for(const [i,data] of saved.entries()){for(const key of ['format','version','sessions','history','sessionDrafts','noteDrafts'])assert.deepEqual(data[key],saved[0][key]);assert.deepEqual(data.view,{volunteer:'all',overlapsOnly:false,openNotes:mode.startsWith('session')?(i===1?['s4']:[]):(i===0?['s4']:[])});assert.equal(data.sessions.find(s=>s.id==='s4').notes,mode==='different-note'?hold:'FINAL / 最新便箋');assert.equal(data.sessions.find(s=>s.id==='s4').start,mode==='session-change'?'12:39':mode.startsWith('session')?'12:38':'12:30');assert.deepEqual(data.sessionDrafts,[]);assert.deepEqual(data.noteDrafts,[])}
   for(let i=original.history.length;i<saved[0].history.length;i++)await press(i%2?a:b,'Undo last change');
   const restored=JSON.parse(await readFile(await download(z,'Save workspace (.json)',mode+'-restored.json'),'utf8'));assert.deepEqual(restored.sessions,original.sessions);assert.deepEqual(restored.history,original.history);
   r.liveEditors.push({mode,passed:true});await c.close();
  }
  const c=await browser.newContext({viewport:{width,height},hasTouch:true}),a=await c.newPage(),b=await c.newPage();for(const page of [a,b]){page.setDefaultTimeout(7000);await page.goto(url)}
  const padded='  取件說明\n請保留\n';await note(a);await a.getByLabel('Handover notes',{exact:true}).fill(padded);await press(a,'Save note');
  await press(b,'Edit '+title);await b.getByLabel('Starts',{exact:true}).fill('12:38');await note(a);await a.getByLabel('Handover notes',{exact:true}).fill('最新取件說明');await press(a,'Save note');await press(b,'Save');
  const saved=JSON.parse(await readFile(await download(a,'Save workspace (.json)','padded-latest.json'),'utf8'));assert.equal(saved.sessions.find(s=>s.id==='s4').notes,'最新取件說明');assert.equal(saved.sessions.find(s=>s.id==='s4').start,'12:38');assert.equal(saved.history.length,original.history.length+3);
  await press(a,'Undo last change');await press(b,'Undo last change');const restored=JSON.parse(await readFile(await download(a,'Save workspace (.json)','padded-restored.json'),'utf8'));assert.equal(restored.sessions.find(s=>s.id==='s4').notes,padded);
  await press(a,'Undo last change');const baseline=JSON.parse(await readFile(await download(b,'Save workspace (.json)','padded-baseline.json'),'utf8'));assert.deepEqual(baseline.sessions,original.sessions);assert.deepEqual(baseline.history,original.history);r.paddedNotePreserved=true;await c.close();
 }
 results.push(r);console.log(width,'passed');await fresh.close();await context.close();
 }
}finally{await writeFile(out+'/results.json',JSON.stringify(results,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
