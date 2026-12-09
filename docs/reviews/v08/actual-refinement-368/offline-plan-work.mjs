import fs from 'node:fs/promises';
import path from 'node:path';
import {openPlan} from './plan-work.mjs';
export async function run(review,{origin}){
 const {page,ev,base}=review;
 const expected=JSON.parse(await fs.readFile(path.join(base,'evidence/v08/actual-refinement-368/after-browser/plan-work/work-one-saturday.json'),'utf8'));
 let form=await openPlan(review,origin,'Saturday — Mixed C');
 const before=await form.locator('input,select,textarea').evaluateAll(es=>es.filter(e=>e.name).map(e=>({name:e.name,value:e.value})));
 if(JSON.stringify(before)!==JSON.stringify(expected.expected))throw Error('Full pending plan changed at cold entry');
 const note=form.locator('textarea[name=note]'),original=await note.inputValue();
 await note.focus();await note.press('Control+End');
 await page.keyboard.insertText('\n\nOffline equipment check\nThe narrow neutral handle is in the lower drawer. Keep the bench selection open until arrival, and leave the original Saturday notes above this paragraph for comparison.');
 const edited=await note.inputValue();await note.press('Control+z');const undo=await note.inputValue();
 await note.press('Control+Shift+z');const redo=await note.inputValue();
 if(undo!==original||redo!==edited)throw Error('Offline native Undo or Redo changed full text');
 const expectedFields=await form.locator('input,select,textarea').evaluateAll(es=>es.filter(e=>e.name).map(e=>({name:e.name,value:e.value})));
 await page.screenshot({path:path.join(ev,'screens','offline-plan-edited.png')});
 await form.getByRole('button',{name:'Close',exact:true}).first().click();
 await page.reload();form=await openPlan(review,origin,'Saturday — Mixed C');
 const restored=await form.locator('input,select,textarea').evaluateAll(es=>es.filter(e=>e.name).map(e=>({name:e.name,value:e.value})));
 await form.locator('textarea[name=note]').press('Control+End');
 await page.screenshot({path:path.join(ev,'screens','offline-plan-after-reload.png')});
 const result={before,original,edited,undo,redo,expectedFields,restored,fullEqual:JSON.stringify(expectedFields)===JSON.stringify(restored),online:await page.evaluate(()=>navigator.onLine)};
 await fs.writeFile(path.join(ev,'offline-plan-work.json'),JSON.stringify(result,null,2));
 if(!result.fullEqual||result.online)throw Error('Offline pending plan did not persist exactly');
 await form.getByRole('button',{name:'Close',exact:true}).first().click();
 return {originalChars:original.length,editedChars:edited.length,undo:true,redo:true,reloadFullEqual:result.fullEqual,online:result.online};
}
