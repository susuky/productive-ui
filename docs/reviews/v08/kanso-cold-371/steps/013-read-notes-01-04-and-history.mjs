
state.noteReads=[];state.versionReads=[];
fs.mkdirSync(path.join(state.ev,'ui-readbacks'),{recursive:true});
state.openNote=async(id)=>{
 const p=state.page;
 if(await p.getByRole('button',{name:'關閉面板',exact:true}).count())await p.getByRole('button',{name:'關閉面板',exact:true}).click();
 if(!await p.getByRole('list',{name:'筆記',exact:true}).isVisible())await p.getByRole('button',{name:'所有筆記',exact:true}).click();
 const list=p.getByRole('list',{name:'筆記',exact:true});
 await list.evaluate(el=>el.scrollTop=0);await p.waitForTimeout(100);
 let found=false;
 for(let k=0;k<6;k++){const item=p.locator('[data-note-id="'+id+'"]');if(await item.count()){await item.scrollIntoViewIfNeeded();await item.click();found=true;break}await list.evaluate(el=>el.scrollTop+=el.clientHeight*.8);await p.waitForTimeout(100)}
 if(!found)throw new Error('UI list cannot find '+id);
 await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();await p.waitForTimeout(180);
};
state.readNote=async(n)=>{
 await state.openNote(n.id);const p=state.page;const editor=p.getByRole('textbox',{name:'筆記內容',exact:true});
 const current={id:n.id,title:await p.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),text:await editor.innerText(),aria:await p.getByRole('tabpanel').first().ariaSnapshot()};
 await shot('note-'+n.id);await editor.click();await p.keyboard.press('Control+End');await p.waitForTimeout(50);await shot('note-'+n.id+'-end');
 state.noteReads.push(current);fs.writeFileSync(path.join(state.ev,'ui-readbacks',n.id+'-current.json'),JSON.stringify(current,null,2));
 await p.getByRole('button',{name:'版本歷史',exact:true}).click();await p.waitForTimeout(150);
 const select=p.getByRole('combobox',{name:'選擇版本',exact:true});let versions=[];
 if(await select.count()){const opts=await select.locator('option').evaluateAll(es=>es.map(x=>({value:x.value,label:x.textContent})));
 for(const o of opts){await select.selectOption(o.value);await p.waitForTimeout(100);const region=p.getByRole('region',{name:'版本內容',exact:true});const text=await region.innerText();const row={note_id:n.id,version_id:o.value,label:o.label,text,visible:await region.isVisible()};await region.evaluate(el=>el.scrollTop=el.scrollHeight);await shot('history-'+o.value);versions.push(row);state.versionReads.push(row);fs.writeFileSync(path.join(state.ev,'ui-readbacks',o.value+'-history.json'),JSON.stringify(row,null,2));}}
 await p.getByRole('button',{name:'關閉面板',exact:true}).click();
 fs.writeFileSync(path.join(state.ev,'ui-reading-progress.json'),JSON.stringify({notes:state.noteReads.map(n=>({id:n.id,title:n.title,characters:n.text.length})),versions:state.versionReads.map(v=>({id:v.version_id,note_id:v.note_id,characters:v.text.length}))},null,2));
 return {id:n.id,title:current.title,characters:current.text.length,versions:versions.length};
};
const batch=[];for(const n of state.input.notes.slice(0,4))batch.push(await state.readNote(n));
return {batch,aria:await page.getByRole('tabpanel').first().ariaSnapshot()};
