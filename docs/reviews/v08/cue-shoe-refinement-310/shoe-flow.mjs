const inputs=g=>g.path.join(g.base,'docs/reviews/v08/cue-shoe-refinement-310/shoe/reviewer-inputs');
export const fixture=(g,name)=>JSON.parse(g.fs.readFileSync(g.path.join(inputs(g),name),'utf8'));
export const check=(g,label,pass,detail={})=>g.cueFlow.check(g,label,pass,detail);
export async function state(g){return g.shoeV.read(g);}
export async function saved(g,id,test,label){return g.shoeV.settle(g,s=>test(s.records.find(r=>r.id===id),s),label);}
export async function exportNative(g,label){await g.page.locator('#data-button').click();const value=await g.download(()=>g.page.locator('#export-button').click(),label);await g.page.locator('#data-close').click();const parsed=JSON.parse(value.bytes.toString());const comparison=g.cueFlow.compare(await state(g),parsed);check(g,label+' complete export',comparison.equal,comparison);g.save(label+'-comparison',comparison);return {...value,parsed};}
export async function restore(g,file,label,count){await g.page.locator('#data-button').click();await g.page.locator('#import-file').setInputFiles(file);await g.page.locator('#confirm-import').waitFor({state:'visible'});await g.page.locator('#confirm-import').click();await g.shoeV.settle(g,s=>s?.records?.length===count,label);await g.page.locator('#data-dialog').waitFor({state:'hidden'});const feedback=await g.page.evaluate(()=>({notice:document.querySelector('#notice').innerText,dialog:document.querySelector('#data-dialog').open,focus:document.activeElement.className}));await g.snap(label+'-success');g.save(label+'-feedback',feedback);return state(g);}
export async function create(g,name,paid,photo,label,viewport={width:1440,height:1000}){
 const input=fixture(g,name);await g.page.setViewportSize(viewport);await g.page.reload();await g.page.waitForSelector('#data-button');
 const count=(await state(g)).records.length,number=(await state(g)).nextNumber;
 if(viewport.width<=760&&await g.page.locator('body.has-selection').count()){await g.tap('[data-action=back]');await g.shoeV.settle(g,s=>s.view.selected===null,'phone list entry');check(g,label+' new entry uses existing queue row',await g.page.locator('.queue-title>#new-button').isVisible());await g.snap(label+'-phone-list');}
 const entry=g.page.locator('body.workspace-empty #detail [data-action=new],#new-button:visible').first();if(viewport.width<=760)await g.tap('#new-button:visible,body.workspace-empty #detail [data-action=new]');else await entry.click();await g.page.waitForSelector('#editor[open]');
 for(const [key,value] of Object.entries(input)){const el=g.page.locator('[name="'+key+'"]');if(await el.count())await el.fill(String(value));}
 await g.page.locator('[name=amountReceived]').fill(paid);
 await g.page.locator('#photos-input').setInputFiles(g.path.join(inputs(g),photo));
 await g.shoeV.settle(g,s=>s.drafts.new?.data?.photos?.[0]?.name===photo&&s.drafts.new.data.notes===input.notes,label+' full new draft');
 const draft=(await state(g)).drafts.new;g.save(label+'-complete-draft',draft);await g.snap(label+'-editor-full');
 await g.page.locator('#editor-close').click();await g.page.locator('#editor').waitFor({state:'hidden'});await g.page.reload();await g.page.waitForSelector('#data-button');
 const resume=g.page.locator('[data-action=resume-new]');if(await resume.isVisible())await resume.click();else await g.page.locator('#new-button').click();
 await g.page.waitForSelector('#editor[open]');const editor=await g.page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#editor input,#editor textarea')].filter(e=>e.name).map(e=>[e.name,e.value])));
 for(const [key,value] of Object.entries(input))if(Object.hasOwn(editor,key))check(g,label+' full restored field '+key,editor[key]===value,{expected:value,actual:editor[key]});
 await g.page.locator('#save-button').focus();await g.page.keyboard.press('Enter');await g.page.locator('#editor').waitFor({state:'hidden'});
 const id='job-'+number;await saved(g,id,(r,s)=>s.records.length===count+1&&r?.notes===input.notes,label+' intake saved');
 const record=(await state(g)).records.find(r=>r.id===id);
 for(const key of ['customer','phone','shoe','repair','quote','notes'])check(g,label+' original value '+key,record[key]===input[key],{expected:input[key],actual:record[key]});
 check(g,label+' paid',record.amountReceived===paid,{actual:record.amountReceived});check(g,label+' pickup',record.pickup===input.pickupDate+'T'+input.pickupTime,{actual:record.pickup});
 await g.snap(label+'-saved');return {id,input,record};
}
export async function noOp(g,id,label){const before=await state(g);await g.page.locator('[data-action=edit],[data-action=resume]').first().click();await g.page.waitForSelector('#editor[open]');await g.page.locator('#save-button').focus();await g.page.keyboard.press('Enter');await g.page.locator('#editor').waitFor({state:'hidden'});const after=await state(g);const compare=g.cueFlow.compare(before,after);g.save(label,compare);check(g,label,compare.equal,compare);return compare;}
export async function correction(g,id,mode,label){
 await g.page.setViewportSize({width:320,height:568});await g.page.reload();await g.page.waitForSelector('.work-ticket');await g.page.locator('[data-action=edit],[data-action=resume]').first().click();await g.page.waitForSelector('#editor[open]');
 g.save(label+'-text200',await g.shoeV.scale(g,mode));
 const before=(await state(g)).records.find(r=>r.id===id),old=await g.page.locator('[name=notes]').inputValue(),addition=' '+label+' — return the blue key ring with the shoe bag.';
 await g.page.locator('[name=notes]').focus();await g.page.keyboard.press('Control+End');await g.page.keyboard.type(addition);const typed=await g.page.locator('[name=notes]').inputValue();
 const undoSteps=[];let undone=typed;while(undone!==old&&undoSteps.length<180){await g.page.keyboard.press('Control+z');const next=await g.page.locator('[name=notes]').inputValue();undoSteps.push(next);if(next===undone)break;undone=next;}const redoSteps=[];for(let i=0;i<undoSteps.length;i++){await g.page.keyboard.press('Control+Shift+z');redoSteps.push(await g.page.locator('[name=notes]').inputValue());}const redone=redoSteps.at(-1);g.save(label+'-native-edit-groups',{old,typed,undoSteps,redoSteps});
 check(g,label+' real keyboard undo redo',typed===old+addition&&undone===old&&redone===typed,{old,typed,undone,redone,groups:undoSteps.length});
 await g.snap(label+'-notes-undo-redo');await g.tap('#save-button');await g.page.locator('#editor').waitFor({state:'hidden'});
 await saved(g,id,r=>r.notes===typed,label+' touch save');const after=(await state(g)).records.find(r=>r.id===id),event=after.history.at(-1);
 check(g,label+' exact field history',event.type==='edit'&&event.changes?.some(c=>c.field==='notes'&&c.from===before.notes&&c.to===typed),event);
 g.save(label+'-history',event);return {before:before.notes,after:typed,event};
}
export async function media(g,label){
 const s=await state(g),rows=[];
 for(const [owner,photos] of [...s.records.map(r=>[r.id,r.photos]),...Object.entries(s.drafts).map(([id,d])=>['draft:'+id,d.data.photos||[]])])for(const photo of photos){
  const original=g.fs.readFileSync(g.path.join(inputs(g),photo.name)),actual=Buffer.from(photo.data.split(',')[1],'base64');
  rows.push({owner,name:photo.name,declaredBytes:photo.size,actualBytes:actual.length,originalBytes:original.length,equalBytes:original.equals(actual)});
 }
 check(g,label+' every original photo byte',rows.every(r=>r.equalBytes&&r.actualBytes===r.declaredBytes),rows);g.save(label,rows);return rows;
}
export async function originalPreserved(g,label){const actual=await state(g),expected=fixture(g,'native-work.json');const comparisons={records:g.cueFlow.compare(expected.records,actual.records.slice(0,2)),drafts:g.cueFlow.compare(expected.drafts,actual.drafts)};check(g,label,comparisons.records.equal&&comparisons.drafts.equal,comparisons);g.save(label,comparisons);return comparisons;}
export async function history(g,label){await g.page.locator('.history-section>summary').click();const fields=g.page.locator('.event-changes>summary');for(let i=0;i<await fields.count();i++)await fields.nth(i).click();await g.snap(label);const shown=await g.page.locator('.history-section').innerText();g.save(label+'-complete-text',{shown});return shown;}
