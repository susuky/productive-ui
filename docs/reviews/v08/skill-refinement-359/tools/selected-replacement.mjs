import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',out=root+'/evidence/v08/skill-refinement-359/selected-replacement';
fs.mkdirSync(out,{recursive:true});
const input=JSON.parse(fs.readFileSync(root+'/.artifacts/skill-refinement-359/original-full-day-with-pending.json','utf8'));
const browser=await chromium.connectOverCDP('http://127.0.0.1:26969');
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
const result={input,snapshots:[]};
const capture=async(page,name)=>{
 const snapshot=await page.evaluate(()=>({state:window.soundingsSnapshot(),value:document.querySelector('#note-editor').value,selection:{start:document.querySelector('#note-editor').selectionStart,end:document.querySelector('#note-editor').selectionEnd,direction:document.querySelector('#note-editor').selectionDirection}}));
 result.snapshots.push({name,...snapshot});return snapshot;
};
try{
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 const page=await context.newPage();await page.goto('http://127.0.0.1:26960/soundings-after/');
 await page.waitForFunction(()=>window.soundingsSnapshot);
 await page.getByRole('button',{name:'Edit note',exact:true}).tap();
 const base=input.records[0].note, selected='north edge of the landing', replacement='north landing rail beside the fixed brass marker';
 const start=base.indexOf(selected),end=start+selected.length;assert.ok(start>=0);
 await page.locator('#note-editor').evaluate((el,{start,end})=>{el.focus();el.setSelectionRange(start,end);},{start,end});
 await capture(page,'selected-full-original');
 await page.keyboard.insertText(replacement);
 const replaced=base.slice(0,start)+replacement+base.slice(end);
 assert.equal((await capture(page,'native-replacement')).value,replaced);
 await page.locator('#note-editor').press('Control+z');
 assert.equal((await capture(page,'native-undo-replacement')).value,base);
 await page.getByRole('button',{name:'Redo typing',exact:true}).tap();
 assert.equal((await capture(page,'native-redo-replacement')).value,replaced);
 await page.screenshot({path:out+'/native-replacement.png',fullPage:true});
 await page.getByRole('button',{name:'Save note',exact:true}).tap();
 const committed=await capture(page,'committed-replacement');
 assert.deepEqual(committed.state.history['obs-0610'],[...input.history['obs-0610'],base]);
 await page.getByRole('button',{name:'Undo correction',exact:true}).tap();
 const undone=await capture(page,'undo-before-new-branch');
 assert.equal(undone.state.data.records[0].note,base);
 assert.deepEqual(undone.state.redo['obs-0610'],[replaced]);
 await page.getByRole('button',{name:'Edit note',exact:true}).tap();
 const addition='\nRevised handover: retain the original north-edge instruction and confirm the marker after lunch.\n新版交班：保留北側平台的原始說明，午餐後複核黃銅標記。\n';
 await page.locator('#note-editor').press('Control+End');await page.keyboard.insertText(addition);
 await page.getByRole('button',{name:'Save note',exact:true}).tap();
 const branched=await capture(page,'new-commit-after-undo');
 const expected=structuredClone(committed.state);
 expected.data.records[0].note=base+addition;expected.redo['obs-0610']=[];
 assert.deepEqual(branched.state,expected);
 assert.equal(await page.getByRole('button',{name:'Redo correction',exact:true}).isDisabled(),true);
 assert.deepEqual(branched.state.drafts,input.drafts);
 assert.deepEqual(branched.state.data.records.slice(1),input.records.slice(1));
 assert.deepEqual(branched.state.history['obs-1235'],input.history['obs-1235']);
 await page.reload();await page.waitForFunction(()=>window.soundingsSnapshot);
 assert.deepEqual((await capture(page,'reloaded-new-branch')).state,expected);
 await page.screenshot({path:out+'/branched-note.png',fullPage:true});
 result.passed=true;console.log(JSON.stringify({passed:true,selected,replacement,originalLength:base.length,allOriginalHistoryAndNeighborValuesPreserved:true,redoClearedAfterNewCommit:true}));
}catch(error){result.error=error.stack;console.error(error.stack);process.exitCode=1;}
finally{
 await context.tracing.stop({path:out+'/trace.zip'});await context.close();await browser.close();
 fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));
}
