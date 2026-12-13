import {run,announcement,draft} from './runner.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const tag=process.argv[2];
const get=p=>p.evaluate(()=>editor.getValue());
const set=(p,s)=>p.evaluate(x=>editor.setValue(x),s);
const shot=async(p,name)=>{await p.waitForTimeout(185);await p.screenshot({path:'output/'+tag+'-'+name+'.png'})};
const failWrite=p=>p.evaluate(()=>{
 window.oldSet=Storage.prototype.setItem;
 Storage.prototype.setItem=function(key,value){throw new DOMException('Test rejected write','QuotaExceededError')};
});
const unblock=p=>p.evaluate(()=>{Storage.prototype.setItem=window.oldSet});
const data={draft:'\n\n\t訊息\n尾端  \n',versions:[
 {id:'abc-123',name:'交接',text:''},{id:'v4',name:'交接',text:'\n\n\t訊息\n尾端 '},
 {id:'v5',name:'Approved',text:'\n\n\t訊息\n尾端  \n'}]};
const transfer={name:'原稿.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))};
const edgeTap=async(p,selector,right)=>{
 const rect=await p.locator(selector).boundingBox();await p.touchscreen.tap(rect.x+(right?rect.width-3:3),rect.y+rect.height/2);
};
await run(async(tab,url,errors)=>{
 let p=await tab(320,420);
 try{
  await set(p,draft);
  await p.setInputFiles('#fileInput',transfer);
  await p.waitForSelector('#import-confirm[open]');
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('dialog[open]').count(),0);
  assert.equal(await get(p),draft);
  await edgeTap(p,'#versions-button',true);
  await p.fill('#version-name','My copy');
  await failWrite(p);await edgeTap(p,'#save-version button',false);
  assert.equal(await p.locator('.snapshot').count(),0);
  assert.equal(await p.inputValue('#version-name'),'My copy');
  await shot(p,'write-error');await unblock(p);
  await edgeTap(p,'#save-version button',true);
  assert.equal(await p.locator('.snapshot').count(),1);
  const before=await p.evaluate(()=>({...localStorage}));
  await p.setInputFiles('#version-file',transfer);
  await failWrite(p);await p.tap('#replace');
  assert.equal(await get(p),draft);assert.deepEqual(await p.evaluate(()=>({...localStorage})),before);
  await shot(p,'import-error');await unblock(p);
  await p.tap('#replace');
  assert.equal(await get(p),data.draft);
  await edgeTap(p,'#versions-button',false);
  await p.tap('.snapshot:first-child');
  assert.match(await p.textContent('#change-count'),/No changes/);
  await p.tap('#all-versions');
  await p.tap('.snapshot:nth-child(2)');
  assert.match(await p.textContent('#diff'),/Final newline/);
  assert.match(await p.textContent('#diff'),/尾端··/);
  await shot(p,'whitespace');await p.tap('#all-versions');
  await p.tap('.snapshot:last-child');await edgeTap(p,'#restore-version',true);
  assert.equal(await get(p),'');assert.equal(await p.title(),'Markdown Editor');
  await p.keyboard.press('Control+z');assert.equal(await get(p),data.draft);
  console.log('OK escape, edge taps, quota fail/retry for both mutations, LF, spaces, tabs, empty restore and Undo');
  await p.tap('#versions-button');await p.fill('#version-name','交接');await p.tap('#save-version button');
  const [down]=await Promise.all([p.waitForEvent('download'),p.tap('#export-json')]);
  const saved='output/'+tag+'-ids.json';await down.saveAs(saved);
  const handoff=JSON.parse(fs.readFileSync(saved));
  assert.deepEqual(handoff.versions.slice(0,3),data.versions);
  assert.equal(new Set(handoff.versions.map(v=>v.id)).size,4);
  await p.tap('#close-versions');await p.context().close();
  p=await tab();
  await set(p,'');await p.click('#browsersavebutton');await p.click('.sweet-alert button.confirm');
  await p.reload();assert.equal(await get(p),'');
  await set(p,announcement);
  const other=await tab(1280,760,p.context());
  for(const [a,t] of [[p,announcement],[other,second()],[p,draft]]){
   await set(a,t);await a.click('#versions-button');await a.fill('#version-name','Approved');await a.press('#version-name','Enter');await a.click('#close-versions');
  }
  function second(){return announcement.replace('Friday','Sunday')}
  await other.click('#versions-button');assert.equal(await other.locator('.snapshot').count(),3);
  await other.click('#close-versions');
  console.log('OK imported IDs and append, empty Browser Save, sequential changes across tabs');
  await set(p,'# First\n\nA phrase\n\nNext');
  await p.click('#versions-button');await p.fill('#version-name','Original');await p.press('#version-name','Enter');await p.click('#close-versions');
  await p.evaluate(()=>{editor.focus();editor.setSelection({line:2,ch:2},{line:2,ch:8})});
  await p.keyboard.type('replacement');
  const changed='# First\n\nA replacement\n\nNext';
  assert.equal(await get(p),changed);
  await p.click('#versions-button');await p.click('#restore-version');await p.keyboard.press('Control+z');
  assert.equal(await get(p),changed);
  await p.keyboard.press('Control+z');assert.equal(await get(p),'# First\n\nA phrase\n\nNext');
  await p.keyboard.press('Control+y');assert.equal(await get(p),changed);
  console.log('OK selected range typed rewrite, restore, Undo twice and Redo');
  await p.evaluate(()=>editor.setValue('qxztypo'));
  await p.waitForSelector('.cm-spell-error');
  await p.click('#spellbutton');
  assert.equal(await p.locator('.cm-spell-error').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
  await p.click('#spellbutton');
  assert.notEqual(await p.locator('.cm-spell-error').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
  console.log('OK local spell dictionary under external-network denial');
  assert.deepEqual(errors,[]);
 }catch(e){await shot(p,'failed');console.error(e,errors);process.exitCode=1}
});
