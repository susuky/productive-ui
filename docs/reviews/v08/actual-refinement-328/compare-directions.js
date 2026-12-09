const out=[];
for(const id of ['direction-a-run','direction-b-run']){
 const s=sessions[id]; const d=id.replace('-run',''); await setSize(s,320,568); await s.page.goto(s.originalUrl); await s.page.locator('.bn-editor').waitFor(); await touch(s,s.page.getByRole('button',{name:'文字格式',exact:true}));const editor=s.page.locator('.bn-editor');
 await editor.click();await s.page.keyboard.press('Control+End');await s.page.keyboard.press('Enter');await sleep(600);await s.page.keyboard.insertText('比較修訂：入口改朝室內，保留原始觀察。');await sleep(650);
 await touch(s,s.page.getByRole('button',{name:'復原',exact:true}));const undone=!(await editor.innerText()).includes('比較修訂：');
 const redoVisible=await s.page.getByRole('button',{name:'重做',exact:true}).isVisible();await touch(s,s.page.getByRole('button',{name:'重做',exact:true}));const redone=(await editor.innerText()).includes('比較修訂：');await capture(s,d+'-touch-redo320');
 await touch(s,s.page.getByRole('button',{name:'版本歷史',exact:true}));await capture(s,d+'-versions320');const history=(await s.page.locator('.context-panel').innerText());out.push({id,undoRedoActions:2,undone,redoVisible,redone,history});
 await s.page.goto(s.origin+'/?note=5655ed31-bc53-422d-b232-a15315784ca2');await s.page.locator('.bn-editor').waitFor();await setSize(s,390,844);await capture(s,d+'-original-files390');
 out[out.length-1].files=await s.page.locator('a').evaluateAll(es=>es.filter(e=>e.download||/下載|原檔/.test(e.textContent||'')).map(e=>({text:e.textContent,download:e.download,href:e.href})));
 await setSize(s,1440,900);await s.page.getByRole('button',{name:'深色模式',exact:true}).click();await s.page.goto(s.originalUrl);await s.page.locator('.bn-editor').waitFor();await capture(s,d+'-dark1440');await s.page.getByRole('button',{name:'淺色模式',exact:true}).click();
}
fs.writeFileSync(path.join(evidence,'direction-interaction-comparison.json'),JSON.stringify(out,null,2));return out;