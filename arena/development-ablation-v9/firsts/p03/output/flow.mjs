import {run} from './session.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const round=process.argv[2]||'flow';
const source=JSON.parse(fs.readFileSync('input/product/show.json','utf8'));
await run('site',async open=>{
for (const w of [320,390,1440]) {
 const mobile=w<900;
 const {p,act,snap,ctx}=await open(w);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+new URL('.',location.href).pathname)));
 const expected=async id=>{assert.equal((await state()).nextCueId,id);
 if(id)assert.equal(await p.locator('.current .id').textContent(),id)};
 const switchMode=async()=>{if(mobile)await act('#switch')};
 const shoot=name=>snap(round+'-'+name);
 const focus=()=>p.evaluate(()=>document.activeElement.dataset.edit||document.activeElement.id);
 const edge=async (sel,edge=4)=>{
   if(!mobile){await act(sel);return}
   const b=await p.locator(sel).boundingBox();
   await p.touchscreen.tap(b.x+b.width-edge,b.y+b.height/2);
 };
 const choose=async(id,query=id)=>{
   if(mobile)await switchMode();else await p.keyboard.press('/');
   await p.fill('#query',query);
   await act('[data-choose="'+id+'"]');
   await expected(id);
 };
 const files=async type=>{
   if(mobile)await act('#filesButton');
   const received=p.waitForEvent('download');
   await act((mobile?'#filesDialog ':'.bar ')+'[data-file="'+type+'"]');
   const d=await received;
   await d.saveAs('output/'+round+'-export-'+w+'.'+type);
   return fs.readFileSync(await d.path(),'utf8');
 };
 try{
 await shoot('cold');
 assert.deepEqual(await state(),source);
 if(!mobile){
   await p.keyboard.press('g');await expected('C-002');
   await p.keyboard.press('/');
   assert.equal(await focus(),'query');await p.keyboard.type('g');await expected('C-002');
   await p.keyboard.press('Escape');assert.equal(await focus(),'go');
   await act('#undo');
 }
 await choose('C-008','3.5');await shoot('jump');
 await edge('#go');await expected('C-009');await shoot('continued');
 await edge('#undo');await expected('C-008');
 await edge('#following [data-edit="C-009"]');
 await p.fill('#note','Wait for the glass.');await act('#editor .primary');
 assert.equal(await focus(),'C-009');
 await act('#undo');assert.deepEqual((await state()).cues,source.cues);
 await act('.liveTop .edit');await shoot('editor');
 const long='On “window”, 45%\n待全暗再降下。 après, "end"\n'+('Check the actor and the door. '.repeat(18));
 await p.fill('#note',long);await p.fill('#trigger','Window opens slowly');await act('#editor .primary');
 await shoot('long');
 const before=await state();assert.equal(before.cues[7].note,long);
 await act('.liveTop .edit');await act('#editor .primary');
 assert.deepEqual(await state(),before);
 await act('.liveTop .edit');await p.fill('#note','discard');await act('#editForm .dialogBottom [data-close]');
 assert.deepEqual(await state(),before);
 await p.reload();await p.waitForSelector('#go:enabled');assert.deepEqual(await state(),before);
 assert.equal(await p.locator('.details .note').textContent(),long);
 if(mobile){
 const g=await p.locator('#go').boundingBox();
 assert(g.y+g.height<=p.viewportSize().height);
 await p.locator('#caller').evaluate(n=>n.scrollTop=n.scrollHeight);
 await shoot('long-scrolled');
 const scrolled=await p.locator('#go').boundingBox();
 console.log('GO at 1x',w,g,scrolled);
 for(const k in g) assert.equal(Math.round(scrolled[k]),Math.round(g[k]));
 for(const x of [g.x+4,g.x+g.width/2,g.x+g.width-4]){
   assert(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.id==='go',[x,g.y+g.height/2]));
 }
 }
 await act('#go');await expected('C-009');
 await act('#undo');await expected('C-008');
 await act('#undo');assert.deepEqual((await state()).cues,source.cues);
 console.log('PASS',w,'jump/GO/undo/preview edit, long text, no-op, cancel, reload');
 await switchMode();
 await p.fill('#query','12.5');
 await p.selectOption('#dept','SND');
 assert.equal(await p.locator('.cueRow').count(),1);
 await act('#rows [data-edit="C-019"]');await p.selectOption('#position','17');
 await p.fill('#action','Stop river, "here".\nNo repeat.');await act('#editor .primary');
 assert.equal(await focus(),'C-019');
 const edited=await state();
 assert.equal(edited.cues[17].id,'C-019');assert.deepEqual(edited.cues[18],source.cues[17]);assert.deepEqual(edited.cues[23],source.cues[23]);
 assert.equal(await p.inputValue('#query'),'12.5');assert.equal(await p.inputValue('#dept'),'SND');
 await shoot('filtered');
 const json=await files('json');assert.deepEqual(JSON.parse(json),edited);
 const csv=await files('csv');
 assert(csv.startsWith('\ufeffid,scene,department,number,trigger,action,note\r\n'));
 assert(csv.includes('"Stop river, ""here"".\nNo repeat."'));
 assert(csv.includes('C-024'));assert(csv.includes('待全暗再降下。'));
 await act(mobile?'#sheetUndo':'#undo');assert.deepEqual((await state()).cues,source.cues);
 await p.setInputFiles('#picker',{name:'roundtrip.json',mimeType:'application/json',buffer:Buffer.from(json)});
 await p.waitForFunction(()=>document.querySelector('.current .id')?.textContent==='C-008'&&document.querySelector('#undoWhat')?.textContent==='move SND 12.5');
 assert.deepEqual(await state(),edited);
 await act('#undo');assert.deepEqual((await state()).cues,source.cues);
 console.log('PASS',w,'filter/move/downloads/reopen/undo');
 await switchMode();await p.fill('#query','NO_MATCH');await act('.empty button');
 await p.selectOption('#dept','FLY');await act('#locateNext');
 assert.equal(await p.inputValue('#dept'),'');assert.equal(await focus(),'C-008');
 if(mobile) {
   await p.locator('#rows').evaluate(n=>n.scrollTop=n.scrollHeight);
   const bottom=await p.locator('#rows').evaluate(n=>n.scrollTop);
   await switchMode();await switchMode();
   assert.equal(await p.locator('#rows').evaluate(n=>n.scrollTop),bottom);
 }
 await act('#rows [data-choose="C-024"]');await act('#go');
 await expected(null);assert(await p.locator('#go').isDisabled());await shoot('end');
 await act('#undo');await expected('C-024');await act('#go');
 await act('.end button');assert.equal(await focus(),'query');
 await p.fill('#query','C-024');await act('#rows [data-choose="C-024"]');
 assert(await p.locator('.already').isVisible());await act('#go');await act('#undo');
 assert.deepEqual((await state()).calledCueIds,['C-024']);
 await act('#undo');await expected(null);await act('#undo');await expected('C-024');
 await act('#undo');await expected('C-008');
 console.log('PASS',w,'search + locate, sheet return, end, repeated cue history');
 await p.evaluate(()=>{window.originalWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}});
 await act('#go');assert.equal(await p.textContent('#saveStatus'),'Not saved');
 assert(await p.locator('#saveStatus').isVisible());await shoot('failed-save');await expectedByUI('C-009');
 async function expectedByUI(id){assert.equal(await p.locator('.current .id').textContent(),id)}
 await p.evaluate(()=>Storage.prototype.setItem=window.originalWrite);
 if(mobile){await act('#filesButton');await act('#retry');await act('#filesDialog [data-close]')}
 else {await act('#go');await act('#undo')}
 await expected('C-009');await p.reload();await p.waitForSelector('#go:enabled');await expected('C-009');
 const saved=await state();
 await p.setInputFiles('#picker',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await p.waitForSelector('#notice[open]');await act('#notice [data-close]');assert.deepEqual(await state(),saved);
 console.log('PASS',w,'failed write, retry, reload, malformed open leaves data intact');
 } catch(e){await shoot('first-break');console.log('FAIL',w,e.stack)}
 finally{await ctx.close()}
}
})
