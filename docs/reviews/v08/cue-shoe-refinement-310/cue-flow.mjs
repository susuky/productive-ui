export function compare(a,b){
 const differences=[];let values=0;
 const walk=(x,y,p)=>{if(x&&typeof x==='object'&&y&&typeof y==='object'){const keys=new Set([...Object.keys(x),...Object.keys(y)]);for(const k of keys){if(!(k in x)||!(k in y))differences.push({path:p+'.'+k,expected:x[k],actual:y[k]});else walk(x[k],y[k],p+'.'+k)}}else{values++;if(x!==y)differences.push({path:p,expected:x,actual:y})}};
 walk(a,b,'$');return {values,differences,equal:differences.length===0};
}
export async function state(g){return g.page.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk-work')))}
export function check(g,label,condition,details={}){const result={label,pass:!!condition,...details};g.record('check',result);if(!condition)throw Error(label);return result}
export async function importCue(g,file){await g.page.locator('#data').click();await g.page.locator('#import').setInputFiles(file);await g.page.locator('#confirm-import').click();await g.page.waitForSelector('.cue');}
export async function exportCue(g,label){await g.page.locator('#data').click();const out=await g.download(()=>g.page.locator('#export').click(),label);await g.page.locator('#data-close').click();return {...out,state:JSON.parse(out.bytes.toString())}}
export async function createShow(g,input,{draft=false,label='new-show'}={}){
 await g.page.setViewportSize({width:1440,height:1000});await g.page.locator('#new-show').click();
 for(const field of ['title','date','doors','start','lead','notes'])await g.page.locator('[name="'+field+'"]').fill(input[field]);
 if(draft){
  await g.page.keyboard.press('Escape');await g.page.reload();await g.page.locator('#new-show').click();
  const fields=await g.page.locator('#fields').evaluate(e=>Object.fromEntries([...e.querySelectorAll('[name]')].map(n=>[n.name,n.value])));
  const expected=Object.fromEntries(['title','date','doors','start','lead','notes'].map(k=>[k,input[k]]));
  const c=compare(expected,fields);g.save(label+'-draft-resume',c);check(g,label+' complete draft survives',c.equal);
 }
 await g.page.locator('#form button[type="submit"]').click();await g.page.waitForSelector('#editor',{state:'hidden'});
 const s=await state(g),created=s.shows.find(x=>x.title===input.title);check(g,label+' saved complete show',!!created);return created;
}
export async function createTask(g,input,{draft=false,label='new-task'}={}){
 await g.page.locator('#new-task').click();
 for(const field of ['title','time','owner','notes'])await g.page.locator('[name="'+field+'"]').fill(input[field]);
 await g.page.locator('[name="team"]').selectOption(input.team);await g.page.locator('[name="critical"]').setChecked(input.critical);
 if(draft){await g.page.keyboard.press('Escape');await g.page.reload();await g.page.locator('#new-task').click();const fields=await g.page.locator('#fields').evaluate(e=>Object.fromEntries([...e.querySelectorAll('[name]')].map(n=>[n.name,n.type==='checkbox'?n.checked:n.value])));const c=compare(input,fields);g.save(label+'-draft-resume',c);check(g,label+' complete draft survives',c.equal)}
 await g.page.locator('[name="title"]').focus();await g.page.keyboard.press('Enter');await g.page.waitForSelector('#editor',{state:'hidden'});
 const s=await state(g),show=s.shows.find(x=>x.id===s.view.selected),task=show.tasks.find(x=>x.title===input.title);check(g,label+' saved by native Enter',!!task);return task;
}
export async function completeKeyboard(g,id,label){
 await g.page.evaluate(()=>{window.__focusAfterChange=null;document.addEventListener('change',()=>queueMicrotask(()=>window.__focusAfterChange={tag:document.activeElement.tagName,id:document.activeElement.id,toggle:document.activeElement.dataset.toggle}),{once:true})});
 await g.page.locator('[data-toggle="'+id+'"]').focus();await g.page.keyboard.press('Space');
 const focused=await g.page.evaluate(()=>({immediate:window.__focusAfterChange,now:{tag:document.activeElement.tagName,id:document.activeElement.id,toggle:document.activeElement.dataset.toggle}}));
 g.save(label+'-focus',focused);check(g,label+' immediate focus is meaningful',focused.immediate&&focused.immediate.tag!=='BODY',focused);return focused;
}
export async function correctionUndo(g,id,expected){
 await g.page.locator('#task-filter').selectOption('all');await g.page.locator('[data-edit-task="'+id+'"]').click();
 await g.page.locator('[name="owner"]').fill(expected.owner);await g.page.locator('[name="notes"]').fill(expected.notes);
 await g.page.locator('#form button[type="submit"]').click();await g.page.waitForSelector('#editor',{state:'hidden'});await g.page.locator('#undo').click();
 const current=await state(g),show=current.shows.find(x=>x.id===current.view.selected),task=show.tasks.find(x=>x.id===id);
 check(g,'completion Undo retains later owner and complete notes',!task.done&&task.owner===expected.owner&&task.notes===expected.notes,{task});
 await g.page.reload();const reloaded=await state(g);check(g,'Undo and later corrections survive reload',compare(current,reloaded).equal);
 return task;
}
export async function noOp(g,id,label){
 const before=await state(g);await g.page.locator('[data-edit-task="'+id+'"]').click();
 await g.page.locator('#form button[type="submit"]').click();await g.page.waitForSelector('#editor',{state:'hidden'});
 const after=await state(g),c=compare(before,after);g.save(label,c);check(g,'no-op Save preserves complete state and history',c.equal);return c;
}
export async function operateEnlarged(g,id,mode,label){
 await g.page.setViewportSize({width:320,height:568});await g.page.reload();await g.page.locator('[data-edit-task="'+id+'"]').click();
 const baseline=await g.page.locator('[name="notes"]').inputValue();
 const fonts=await g.page.evaluate(g.textTools.enlargeText,{factor:2,includeRoot:mode==='root-spacing200'});
 if(mode==='root-spacing200')await g.page.evaluate(()=>{const s=new CSSStyleSheet();s.replaceSync('body * {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p {margin-block-end:2em!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,s]});
 await g.page.locator('[name="notes"]').focus();await g.page.keyboard.press('Control+End');await g.page.keyboard.type(' enlarged correction');await g.page.keyboard.press('Control+z');
 check(g,label+' native text Undo',await g.page.locator('[name="notes"]').inputValue()===baseline);
 await g.page.keyboard.press('Control+Shift+z');check(g,label+' native text Redo',await g.page.locator('[name="notes"]').inputValue()===baseline+' enlarged correction');
 await g.page.keyboard.press('Control+z');await g.snap(label+'-notes');
 const observed=await g.page.evaluate(g.textTools.observeEnlargedText,'after-keyboard-correction');g.save(label+'-fonts',{fonts,observed});
 const before=await state(g);await g.tap('#form button[type="submit"]');await g.page.waitForSelector('#editor',{state:'hidden'});
 const after=await state(g);g.save(label+'-saved',compare(before,after));check(g,label+' unchanged text committed with touch',!after.drafts[after.view.selected+':'+id]);
 await g.page.reload();return {label,fontMismatchCount:observed.fontMismatchCount};
}
export async function originalPreserved(g,original,current,label){
 const actual={shows:current.shows.filter(s=>original.shows.some(o=>o.id===s.id)).map(s=>({...s,history:s.history.slice(0,original.shows.find(o=>o.id===s.id).history.length)})),drafts:Object.fromEntries(Object.keys(original.drafts).map(k=>[k,current.drafts[k]]))};
 const expected={shows:original.shows,drafts:original.drafts};
 const c=compare(expected,actual);g.save(label,c);check(g,label,c.equal);return c;
}
