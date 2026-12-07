globalThis.setupEditor=async(product,variant,navigate=true)=>{
if(navigate)await goto(product,variant);
if(product==='stillwork'){if(!await page.getByRole('button',{name:'Documents',exact:true}).isVisible())await menu('.scene-picker');await page.getByRole('button',{name:'Documents',exact:true}).click();await page.locator('[data-note="1"]').click();if(!await page.locator('#note-body').isVisible()){if(!await page.locator('#preview-note').isVisible())await menu('.notes-data-menu');await page.locator('#preview-note').click();}await page.locator('#note-body').waitFor({state:'visible'});}
else if(product==='bookshop'){await page.locator('#navDesk').click();await page.getByRole('button',{name:/查看 YB-0001/}).click();await page.getByRole('button',{name:'修改取書資料',exact:true}).click();await page.locator('#editNotes').waitFor({state:'visible'});}
else{if(!await page.locator('#notes').isVisible())await page.locator('a[href="#inquiry"]').first().click();await page.locator('#notes').waitFor({state:'visible'});}
await settle();
};
globalThis.fieldFor=product=>page.locator(product==='stillwork'?'#note-body':product==='bookshop'?'#editNotes':'#notes');
globalThis.nativeSave=async(product)=>{
if(product==='stillwork'){await page.locator('#save-note').click();await page.waitForFunction(()=>document.getElementById('save-note').disabled);}
else if(product==='bookshop'){await page.locator('#recordSave').click();await page.getByRole('button',{name:'修改取書資料',exact:true}).waitFor({state:'visible'});}
else{await page.locator('#save-draft').click();assert((await page.locator('#save-status').textContent()).includes('詢問草稿已保存'));}
};
globalThis.keyboardResults=[];
globalThis.keyboardEdit=async(product,variant)=>{
use(variant);await page.setViewportSize({width:1440,height:960});await setupEditor(product,variant);
const marker={stillwork:'【更新：備妥兩支粗筆。】',bookshop:'【中段補記：不需塑膠套。】',photography:'【補記：請保留手部細節。】'}[product];
const final=product==='stillwork'?fixtures.document.body:product==='bookshop'?fixtures.reservation.notes:fixtures.inquiry.notes;
const position=final.indexOf(marker);assert.equal(position,product==='stillwork'?35:20);assert.equal(final.lastIndexOf(marker),position);
const before=final.slice(0,position)+final.slice(position+marker.length);
assert.equal(await fieldFor(product).inputValue(),final);
await fieldFor(product).fill(before);await nativeSave(product);await page.reload();await setupEditor(product,variant,false);assert.equal(await fieldFor(product).inputValue(),before);
const field=fieldFor(product);await field.click();await page.keyboard.press('Control+Home');for(let i=0;i<position;i++)await page.keyboard.press('ArrowRight');const caret=await field.evaluate(e=>({start:e.selectionStart,end:e.selectionEnd,focused:document.activeElement===e}));assert.deepEqual(caret,{start:position,end:position,focused:true});
await page.keyboard.insertText(marker);const inserted=await field.inputValue();assert.equal(inserted,final);
await page.keyboard.press('Control+Z');const undone=await field.inputValue();assert.equal(undone,before);
await page.keyboard.press('Control+Shift+Z');const redone=await field.inputValue();assert.equal(redone,final);
await nativeSave(product);await page.reload();await setupEditor(product,variant,false);const reloaded=await fieldFor(product).inputValue();assert.equal(reloaded,final);
save(product+'-'+variant+'-keyboard-edit.json',{product,variant,before,marker,position,caret,inserted,undone,redone,reloaded,expected:final,undoExact:true,redoExact:true,reloadExact:true});
const result={product,variant,beforeLength:before.length,position,insertedLength:marker.length,finalLength:final.length,undoExact:true,redoExact:true,reloadExact:true};keyboardResults.push(result);save('keyboard-summary.json',keyboardResults);return result;
};
return {keyboardReady:true};
