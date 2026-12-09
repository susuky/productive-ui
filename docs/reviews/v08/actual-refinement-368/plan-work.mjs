import fs from 'node:fs/promises';
import path from 'node:path';
const program='e6e487c6-9028-41a3-b911-83a2ace168a7';
export async function openPlan(review,origin,name) {
 const {page}=review;
 await page.goto(origin+'/#/plans?program='+program);
 const title=page.getByText(name,{exact:true});await title.waitFor();
 if(!await title.evaluate(e=>e.closest('details').open))await title.click();
 await title.locator('xpath=ancestor::details[1]').getByRole('button',{name:'Edit plan',exact:true}).click();
 const form=page.getByRole('dialog').filter({has:page.locator('textarea[name=note]')});
 await form.locator('input[name=name]').waitFor();
 const details=form.locator('details').filter({has:page.locator('summary').filter({hasText:'Rest and notes'})});
 if(!await details.evaluate(e=>e.open))await details.locator('summary').click();
 return form;
}
export async function revertRead(review,{origin}) {
 const {page,ev}=review; const out=path.join(ev,'plan-work');await fs.mkdir(out,{recursive:true});
 let form=await openPlan(review,origin,'Saturday — Mixed C');
 const note=form.locator('textarea[name=note]'),original=await note.inputValue();
 await note.focus();await note.press('Control+End');await page.keyboard.insertText('\nTemporary equipment check before returning to the saved plan.');
 const changed=await note.inputValue();await note.press('Control+z');const undo=await note.inputValue();
 await note.press('Control+Shift+z');const redo=await note.inputValue();await note.press('Control+z');const restored=await note.inputValue();
 const result={original,changed,undo,redo,restored,undoPass:undo===original,redoPass:redo===changed,reverted:restored===original};
 await fs.writeFile(path.join(out,'clean-plan-native-revert.json'),JSON.stringify(result,null,2));
 if(!result.undoPass||!result.redoPass||!result.reverted)throw Error('Native plan undo or redo differs');
 await form.getByRole('button',{name:'Close',exact:true}).first().click();
 await page.getByRole('button',{name:'Add session',exact:true}).click();
 form=page.getByRole('dialog').filter({has:page.locator('textarea[name=note]')});
 await form.locator('input[name=name]').waitFor();
 const details=form.locator('details').filter({has:page.locator('summary').filter({hasText:'Rest and notes'})});
 if(!await details.evaluate(e=>e.open))await details.locator('summary').click();
 const draft=form.locator('textarea[name=note]'),opening=await draft.inputValue();
 await draft.focus();await draft.press('Control+End');await page.keyboard.insertText('\nTemporary packing thought; return to the original unfinished work.');
 const added=await draft.inputValue();await draft.press('Control+z');const draftUndo=await draft.inputValue();
 await draft.press('Control+Shift+z');const draftRedo=await draft.inputValue();await draft.press('Control+z');const final=await draft.inputValue();
 const pending={opening,added,undo:draftUndo,redo:draftRedo,final,undoPass:draftUndo===opening,redoPass:draftRedo===added,reverted:final===opening};
 await fs.writeFile(path.join(out,'original-pending-native-revert.json'),JSON.stringify(pending,null,2));
 if(!pending.undoPass||!pending.redoPass||!pending.reverted)throw Error('Original pending draft undo or redo differs');
 await form.getByRole('button',{name:'Close',exact:true}).first().click();
 return {clean:{undo:result.undoPass,redo:result.redoPass,reverted:result.reverted},pending:{undo:pending.undoPass,redo:pending.redoPass,reverted:pending.reverted}};
}
export async function prepare(review,{origin,name,title,label,addition,weightDelta}) {
 const {page,ev}=review;const out=path.join(ev,'plan-work');await fs.mkdir(out,{recursive:true});
 let form=await openPlan(review,origin,name);
 const before=await form.locator('input,select,textarea').evaluateAll(es=>es.filter(e=>e.name).map(e=>({name:e.name,value:e.value})));
 const originalNote=await form.locator('textarea[name=note]').inputValue(),note=originalNote+'\n\n'+addition;
 await form.locator('input[name=name]').fill(title);
 await form.locator('textarea[name=note]').fill(note);
 const weight=form.locator('input[name=weight0]'),weightValue=String(Number(await weight.inputValue())+weightDelta);
 await weight.fill(weightValue);
 const reps=form.locator('input[name=reps0]'),repsValue=String(Number(await reps.inputValue())+1);await reps.fill(repsValue);
 const expected=await form.locator('input,select,textarea').evaluateAll(es=>es.filter(e=>e.name).map(e=>({name:e.name,value:e.value})));
 await page.screenshot({path:path.join(out,label+'-before-close.png')});
 await form.getByRole('button',{name:'Close',exact:true}).first().click();
 await page.reload();form=await openPlan(review,origin,name);
 const restored=await form.locator('input,select,textarea').evaluateAll(es=>es.filter(e=>e.name).map(e=>({name:e.name,value:e.value})));
 const fullEqual=JSON.stringify(expected)===JSON.stringify(restored);
 await form.locator('textarea[name=note]').press('Control+End');
 await page.screenshot({path:path.join(out,label+'-after-reload.png')});
 const result={label,name,title,originalNote,note,weightValue,repsValue,before,expected,restored,fullEqual};
 await fs.writeFile(path.join(out,label+'.json'),JSON.stringify(result,null,2));
 if(!fullEqual)throw Error('Complete pending plan fields changed after close and reload');
 await form.getByRole('button',{name:'Close',exact:true}).first().click();
 return {label,title,noteChars:note.length,weightValue,repsValue,fullEqual};
}
