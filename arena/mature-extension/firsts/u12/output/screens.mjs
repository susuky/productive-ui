import {run,announcement,draft} from "./runner.mjs";
import assert from 'node:assert/strict';
const tag=process.argv[2];
await run(async (tab,url,errors)=>{
 for (const [w,h] of [[1280,760],[320,480],[390,630]]){
  const p=await tab(w,h);
  const shot=async name=>{await p.waitForTimeout(165);await p.screenshot({path:'output/'+tag+'-'+w+'-'+name+'.png'})};
  const hit=async selector=>w<600?p.tap(selector):p.click(selector);
  const open=async()=>await hit('#versions-button');
  const close=async()=>await hit('#close-versions');
  const get=()=>p.evaluate(()=>editor.getValue());
  try {
   await p.setInputFiles('#fileInput','input/announcement.md');
   await p.waitForFunction(()=>document.title==='North Quay release');
   await shot('edit');
   await open();await shot('empty');
   const save=async()=>{
    await p.fill('#version-name','Approved');
    await hit('#save-version button');
   };
   await save();await close();
   await p.evaluate(d=>editor.setValue(d),announcement.replace("Friday","Sunday"));
   await open();await save();await close();
   await p.evaluate(d=>editor.setValue(d),draft);
   await open();await shot('list');
   await hit('#version-list button:last-child');await shot('compare');
   assert.equal(await get(),draft);
   await hit('#restore-version');await shot('restored');
   assert.equal(await get(),announcement);
   if(w<600)await hit('#undo-restore');
   else await p.keyboard.press('Control+z');
   assert.equal(await get(),draft);
   console.log('Passed',w,await p.title());
  } catch(e){console.error(w,e.message,errors);await shot('error');process.exitCode=1}
  await p.context().close();
 }
});
