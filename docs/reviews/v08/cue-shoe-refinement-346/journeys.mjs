import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
export function helpers(api){
 const {state,root,ev,doc,capture,uiDownload,log}=api;
 const inputs=JSON.parse(fs.readFileSync(path.join(doc,'new-work-inputs.json'),'utf8'));
 const page=k=>state.pages[k];
 const write=(name,value)=>fs.writeFileSync(path.join(ev,name+'.json'),JSON.stringify(value,null,2));
 async function native(kind,name){
  const p=page(kind);await p.locator(kind==='cue'?'#data':'#data-button').click();
  const file=await uiDownload(kind,()=>p.locator(kind==='cue'?'#export':'#export-button').click(),name+'.json');
  await p.locator('#data-close').click();return JSON.parse(fs.readFileSync(file,'utf8'));
 }
 async function importNative(kind,file){
  const p=page(kind);await p.locator(kind==='cue'?'#data':'#data-button').click();
  await p.locator(kind==='cue'?'#import':'#import-file').setInputFiles(file);await p.locator('#confirm-import').click();
  await p.locator('#data-dialog').waitFor({state:'hidden'});
 }
 async function readEditor(kind){
  return page(kind).locator(kind==='cue'?'#fields [name]':'#editor-fields [name]').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.name,n.type==='checkbox'?n.checked:n.value])));
 }
 async function newCueShow(data){
  const p=page('cue');if(await p.locator('#empty-create').count())await p.locator('#empty-create').click();
  else{if(!await p.locator('#new-show').isVisible())await p.locator('#back').click();await p.locator('#new-show').click();}
  for(const[k,v]of Object.entries(data))await p.locator('#fields [name="'+k+'"]').fill(v);
  assert.deepEqual(await readEditor('cue'),data);await p.locator('#form button[type=submit]').click();await p.locator('#editor').waitFor({state:'hidden'});
 }
 async function newCueTask(data){
  const p=page('cue');await p.locator('#new-task').click();
  for(const[k,v]of Object.entries(data)){const loc=p.locator('#fields [name="'+k+'"]');if(k==='critical')await loc.setChecked(v);else if(k==='team')await loc.selectOption(v);else await loc.fill(v);}
  assert.deepEqual(await readEditor('cue'),data);await p.locator('#form button[type=submit]').click();await p.locator('#editor').waitFor({state:'hidden'});
 }
 async function newShoe(data){
  const p=page('shoe');if(!await p.locator('#new-button').isVisible()&&await p.locator('[data-action=back]').count())await p.locator('[data-action=back]').click();
  if(await p.locator('#detail [data-action=new]').isVisible())await p.locator('#detail [data-action=new]').click();else await p.locator('#new-button').click();
  for(const[k,v]of Object.entries(data)){if(k==='photo')continue;if(k==='pickup'){await p.locator('[name=pickupDate]').fill(v.split('T')[0]);await p.locator('[name=pickupTime]').fill(v.split('T')[1]);}else await p.locator('#editor-fields [name="'+k+'"]').fill(v);}
  await p.locator('#photos-input').setInputFiles(path.join(doc,'shoe/original-inputs',data.photo));
  await p.locator('.photo-edit img').waitFor();await p.locator('#save-button').click();await p.locator('#editor').waitFor({state:'hidden'});
  await p.getByRole('heading',{name:data.customer,exact:true}).waitFor();
 }
 async function touch(kind,selector){
  const p=page(kind),loc=p.locator(selector);await loc.scrollIntoViewIfNeeded();const b=await loc.boundingBox();assert.ok(b);
  const cdp=await state.contexts[kind].newCDPSession(p);const point={x:b.x+b.width/2,y:b.y+b.height/2,radiusX:3,radiusY:3,force:1,id:1};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();log('native-touch',{kind,selector,point});
 }
 async function editNotes(kind,text){
  const p=page(kind);if(kind==='cue'){const t=state.workIds.cueTask;await p.locator('[data-edit-task="'+t+'"]').click();await p.locator('[name=notes]').fill(text);await p.locator('#form button[type=submit]').click();}
  else{await p.locator('[data-action=edit],[data-action=resume]').click();await p.locator('[name=notes]').fill(text);await p.locator('#save-button').click();}
  await p.locator('#editor').waitFor({state:'hidden'});
 }
 async function allOriginalUI(kind){
  const p=page(kind),seed=JSON.parse(fs.readFileSync(path.join(doc,kind,'inputs/native-work.json'),'utf8')),result={records:[],drafts:[]};await p.setViewportSize({width:1440,height:1000});
  if(kind==='cue'){
   for(const show of seed.shows){
    await p.locator('[data-show="'+show.id+'"]').click();await p.locator('#task-filter').selectOption('all');
    await p.locator('.show-note summary').click();assert.equal(await p.locator('.show-note-body p').innerText(),show.notes);
    for(const t of show.tasks){const row=p.locator('.cue').filter({has:p.locator('[data-edit-task="'+t.id+'"]')});await row.locator('summary').click();assert.equal(await row.locator('.notes').innerText(),t.notes);}
    await p.locator('.history summary').click();const hist=await p.locator('.history').innerText();for(const h of show.history)assert.ok(hist.includes(h.text));
    result.records.push({id:show.id,tasks:show.tasks.length,completeInstructions:true,completeHistory:true});await capture(kind,'original-'+kind+'-'+show.id);
   }
   for(const[key,d]of Object.entries(seed.drafts)){if(d.kind!=='task')continue;await p.locator('[data-show="'+d.showId+'"]').click();await p.locator('[data-edit-task="'+d.id+'"]').click();assert.deepEqual(await readEditor(kind),d.data);result.drafts.push({key,completeValues:true});await capture(kind,'original-cue-draft');await p.locator('#close').click();}
  }else{
   await p.locator('[data-filter=all]').click();
   for(const r of seed.records){
    await p.locator('[data-record="'+r.id+'"]').click();assert.equal(await p.locator('.working-copy .longtext').nth(0).innerText(),r.repair);if(r.notes)assert.equal(await p.locator('.working-copy .longtext').nth(1).innerText(),r.notes);
    await p.locator('.history-section>summary').click();for(const h of r.history)assert.ok((await p.locator('.history-section').innerText()).includes(h.text));
    for(let i=0;i<r.photos.length;i++){const photo=r.photos[i];await p.locator('[data-photo="'+i+'"]').click();await p.locator('#photo-full').waitFor();const downloaded=await uiDownload(kind,()=>p.locator('#photo-download').click(),'original-'+r.id+'-'+photo.name);assert.ok(fs.readFileSync(downloaded).equals(fs.readFileSync(path.join(doc,'shoe/original-inputs',photo.name))));await capture(kind,'original-photo-'+r.id+'-'+i);await p.locator('#photo-close').click();}
    result.records.push({id:r.id,completeRepair:true,completeNotes:true,completeHistory:true,originalPhotos:r.photos.length});await capture(kind,'original-'+kind+'-'+r.id);
   }
   for(const[key,d]of Object.entries(seed.drafts)){await p.locator('[data-record="'+key+'"]').click();await p.locator('[data-action=resume]').click();const actual=await readEditor(kind);for(const[k,v]of Object.entries(d.data)){if(k==='photos')continue;if(k==='pickup'){assert.equal(actual.pickupDate+'T'+actual.pickupTime,v);}else assert.equal(actual[k],v);}result.drafts.push({key,completeValues:true,photos:await p.locator('.photo-edit img').count()});await capture(kind,'original-shoe-draft');await p.locator('#editor-close').click();}
  }
  write(kind+'-original-ui-readback',result);return result;
 }
 return {inputs,page,write,native,importNative,readEditor,newCueShow,newCueTask,newShoe,touch,editNotes,allOriginalUI,assert};
}
