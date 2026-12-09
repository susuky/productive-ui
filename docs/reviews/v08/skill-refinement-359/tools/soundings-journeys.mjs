import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',art=root+'/.artifacts/skill-refinement-359',out=root+'/evidence/v08/skill-refinement-359/journeys';
fs.mkdirSync(out,{recursive:true});
const input=JSON.parse(fs.readFileSync(art+'/original-full-day-with-pending.json','utf8'));
const {drafts,history,...data}=input, seed={data,selected:'obs-0610',drafts,history};
const browser=await chromium.connectOverCDP('http://127.0.0.1:26969');
const result={input,scenarios:[]};
const whole=async(page,name,steps)=>{
 const observed=await page.evaluate(()=>({state:window.soundingsSnapshot(),focus:document.activeElement?.id,editor:document.querySelector('#note-editor').value,note:document.querySelector('#note-body').textContent,editing:!document.querySelector('#edit-view').hidden,selection:[document.querySelector('#note-editor').selectionStart,document.querySelector('#note-editor').selectionEnd]}));
 steps.push({name,observed});return observed;
};
const wait=page=>page.waitForFunction(()=>window.soundingsSnapshot);
const note=(state,id)=>state.data.records.find(r=>r.id===id).note;
async function openContext(folder,width=1440) {
 const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},hasTouch:width<500,acceptDownloads:true});
 await context.addInitScript(seed=>{if(!localStorage.getItem('soundings-harbour-353'))localStorage.setItem('soundings-harbour-353',JSON.stringify(seed));},seed);
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 const page=await context.newPage();await page.goto('http://127.0.0.1:26960/'+folder+'/');await wait(page);return {context,page};
}
async function saveExport(page,filename){
 const next=page.waitForEvent('download');await page.getByRole('button',{name:/Export day/}).click();
 const download=await next;await download.saveAs(filename);return JSON.parse(fs.readFileSync(filename,'utf8'));
}
try {
 const {context,page}=await openContext('soundings-before');
 const steps=[],scenario={name:'original-before',steps};result.scenarios.push(scenario);
 try {
  let initial=await whole(page,'initial',steps);assert.deepEqual(initial.state,seed);
  await page.getByRole('button',{name:'Edit note',exact:true}).click();
  const original=await page.locator('#note-editor').inputValue(),insert='\nBefore check: retain the complete observation.\n';
  await page.locator('#note-editor').evaluate(e=>e.setSelectionRange(83,83));
  await page.keyboard.insertText(insert);
  assert.equal(await page.locator('#note-editor').inputValue(),original.slice(0,83)+insert+original.slice(83));
  await page.keyboard.press('Control+z');assert.equal(await page.locator('#note-editor').inputValue(),original);
  await whole(page,'native-undo',steps);
  await page.keyboard.press('Control+Shift+Z');assert.equal(await page.locator('#note-editor').inputValue(),original.slice(0,83)+insert+original.slice(83));
  await whole(page,'native-redo',steps);
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.getByRole('button',{name:'Undo correction',exact:true}).click();
  const undone=await whole(page,'saved-undo',steps);assert.equal(note(undone.state,'obs-0610'),input.history['obs-0610'].at(-1));
  scenario.redoControlCount=await page.getByRole('button',{name:/Redo correction/}).count();
  await page.keyboard.press('Control+Shift+Z');
  const attempted=await whole(page,'saved-redo-shortcut',steps);
  scenario.nativeUndoRedo=true;scenario.savedUndo=true;scenario.savedRedoMissing=scenario.redoControlCount===0&&note(attempted.state,'obs-0610')===note(undone.state,'obs-0610');
  assert.equal(scenario.savedRedoMissing,true);
  await page.screenshot({path:out+'/before-saved-undo-no-redo.png',fullPage:true});
 }finally {await context.tracing.stop({path:out+'/before-trace.zip'});await context.close();}
 for(const width of [1440,390,320]){
  const {context,page}=await openContext('soundings-after',width),steps=[];
  const scenario={name:'after-'+width,steps};result.scenarios.push(scenario);
  try {
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   const initial=await whole(page,'initial',steps);
   assert.deepEqual(initial.state.data,data);assert.deepEqual(initial.state.drafts,drafts);assert.deepEqual(initial.state.history,history);
   const activate=async locator=>width<500?locator.tap():locator.click();
   await activate(page.getByRole('button',{name:'Edit note',exact:true}));
   await activate(page.getByRole('button',{name:'Save note',exact:true}));
   assert.deepEqual((await whole(page,'unchanged-save',steps)).state,initial.state);
   await activate(page.getByRole('button',{name:'Edit note',exact:true}));
   const original=await page.locator('#note-editor').inputValue();
   const insertion='\nMeasured again from the same north landing.\n補記：維持相同讀點與完整原文。\n';
   const corrected=original.slice(0,83)+insertion+original.slice(83);
   await page.locator('#note-editor').evaluate(e=>e.setSelectionRange(83,83));await page.keyboard.insertText(insertion);
   assert.equal(await page.locator('#note-editor').inputValue(),corrected);
   await whole(page,'native-insert',steps);
   await activate(page.getByRole('button',{name:'Undo typing',exact:true}));assert.equal(await page.locator('#note-editor').inputValue(),original);
   await whole(page,'native-toolbar-undo',steps);
   await activate(page.getByRole('button',{name:'Redo typing',exact:true}));assert.equal(await page.locator('#note-editor').inputValue(),corrected);
   await whole(page,'native-toolbar-redo',steps);
   await page.keyboard.press('Control+z');assert.equal(await page.locator('#note-editor').inputValue(),original);
   await page.keyboard.press('Control+Shift+Z');assert.equal(await page.locator('#note-editor').inputValue(),corrected);
   await whole(page,'native-keyboard-redo',steps);
   await page.screenshot({path:out+'/after-'+width+'-native-editor.png',fullPage:true});
   await activate(page.getByRole('button',{name:'Save note',exact:true}));
   let saved=await whole(page,'saved-correction',steps);
   assert.equal(note(saved.state,'obs-0610'),corrected);
   assert.deepEqual(saved.state.history['obs-0610'],[...history['obs-0610'],original]);
   assert.deepEqual(saved.state.drafts,drafts);
   await activate(page.getByRole('button',{name:'Undo correction',exact:true}));
   let undone=await whole(page,'saved-undo',steps);
   assert.equal(note(undone.state,'obs-0610'),original);assert.deepEqual(undone.state.redo['obs-0610'],[corrected]);
   await activate(page.getByRole('button',{name:'Redo correction',exact:true}));
   assert.equal(note((await whole(page,'saved-redo',steps)).state,'obs-0610'),corrected);
   await activate(page.getByRole('button',{name:'Undo correction',exact:true}));
   await activate(page.locator('[data-id="obs-1235"]'));
   await activate(page.getByRole('button',{name:'Edit note',exact:true}));
   const neighborOriginal=input.records.find(r=>r.id==='obs-1235').note;
   const neighbor=neighborOriginal+'\nSecond observer confirmed the cleared wake at the same staff.\n交班核對：保留原始船浪記錄。\n';
   await page.locator('#note-editor').press('Control+End');await page.keyboard.insertText(neighbor.slice(neighborOriginal.length));
   await activate(page.getByRole('button',{name:'Save note',exact:true}));
   await whole(page,'neighbor-saved',steps);
   await activate(page.locator('[data-id="obs-0610"]'));
   await page.reload();await wait(page);
   const returned=await whole(page,'reload-before-redo',steps);
   assert.equal(note(returned.state,'obs-0610'),original);
   assert.equal(note(returned.state,'obs-1235'),neighbor);
   assert.deepEqual(returned.state.drafts,drafts);
   assert.deepEqual(returned.state.redo['obs-0610'],[corrected]);
   await activate(page.getByRole('button',{name:'Redo correction',exact:true}));
   const restored=await whole(page,'redo-after-neighbor-and-reload',steps);
   assert.equal(note(restored.state,'obs-0610'),corrected);
   assert.equal(note(restored.state,'obs-1235'),neighbor);
   assert.deepEqual(restored.state.history['obs-0610'],[...history['obs-0610'],original]);
   assert.deepEqual(restored.state.history['obs-1235'],[...history['obs-1235'],neighborOriginal]);
   assert.deepEqual(restored.state.drafts,drafts);
   await page.keyboard.press('Control+z');
   assert.equal(note((await whole(page,'saved-keyboard-undo',steps)).state,'obs-0610'),original);
   await activate(page.getByRole('button',{name:'Edit note',exact:true}));
   await activate(page.getByRole('button',{name:'Save note',exact:true}));
   assert.equal(await page.getByRole('button',{name:'Redo correction',exact:true}).isEnabled(),true);
   await page.keyboard.press('Control+Shift+Z');
   assert.equal(note((await whole(page,'unchanged-save-preserves-redo',steps)).state,'obs-0610'),corrected);
   await activate(page.locator('[data-id="obs-1855"]'));
   assert.equal(await page.locator('#note-editor').inputValue(),drafts['obs-1855']);
   await page.reload();await wait(page);assert.equal(await page.locator('#note-editor').inputValue(),drafts['obs-1855']);
   await whole(page,'complete-original-draft-return',steps);
   await activate(page.locator('[data-id="obs-0610"]'));
   const exported=await saveExport(page,out+'/after-'+width+'-full-day.json');
   const expected=structuredClone(data);
   expected.records.find(r=>r.id==='obs-0610').note=corrected;
   expected.records.find(r=>r.id==='obs-1235').note=neighbor;
   const {drafts:ed,history:eh,redo:er,...actualData}=exported;
   assert.deepEqual(actualData,expected);assert.deepEqual(ed,drafts);
   assert.deepEqual(eh,{'obs-0610':[...history['obs-0610'],original],'obs-1235':[...history['obs-1235'],neighborOriginal]});
   assert.deepEqual(er,{'obs-0610':[],'obs-1235':[]});
   await whole(page,'exported-complete-day',steps);
   await page.screenshot({path:out+'/after-'+width+'-saved.png',fullPage:true});
   scenario.expectedExport={...expected,drafts,history:eh,redo:er};scenario.exported=exported;scenario.errors=errors;
   assert.deepEqual(errors,[]);scenario.passed=true;
  }catch(error){scenario.error=error.stack;throw error;}
  finally{await context.tracing.stop({path:out+'/after-'+width+'-trace.zip'});await context.close();}
 }
} catch(error){result.error=error.stack;throw error;}
finally{
 fs.writeFileSync(out+'/full-results.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(result.scenarios.map(({name,passed,nativeUndoRedo,savedUndo,savedRedoMissing,error})=>({name,passed,nativeUndoRedo,savedUndo,savedRedoMissing,error})),null,2));
 await browser.close();
}
