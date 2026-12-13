const fs=require('node:fs'),path=require('node:path');
const {launch,editor,screens,selection}=require('../../../../private/svg/editor.cjs');
const [destArg,siteArg]=process.argv.slice(2),dest=path.resolve(destArg),site=path.resolve(siteArg);
if(fs.existsSync(dest))throw Error('Use a new output directory');fs.mkdirSync(dest,{recursive:true});
(async()=>{const b=await launch();try{for(const size of screens){
 const d=path.join(dest,String(size[0]));fs.mkdirSync(d);const errors=[],e=await editor(b,site,size,errors),{page,act,open,shape,save,settle}=e;
 await open(path.resolve(__dirname,'../../../../private/svg/fixtures/tags.svg'),'tag');await act('#tool_undo');await settle();await act('#tool_redo');await settle();await shape('seal');await page.keyboard.press('Tab');await settle();
 const afterTab=await page.evaluate(()=>({selected:window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(x=>x.id),panel:document.querySelector('#elem_id').value,editorSelected:window.svgEditor.selectedElement?.id,active:document.activeElement.id}));await page.screenshot({path:path.join(d,'01-tab.png')});
 const field=page.locator('#elem_id input');await field.press('End');await field.press('k');await field.press('Tab');await settle();await page.screenshot({path:path.join(d,'02-edit.png')});await save(path.join(d,'02-edit.svg'));
 await act('#tool_undo');await settle();await save(path.join(d,'03-undo.svg'));await act('#tool_redo');await settle();await save(path.join(d,'04-redo.svg'));
 fs.writeFileSync(path.join(d,'result.json'),JSON.stringify({size,afterTab,errors},null,2));console.log(JSON.stringify({size,afterTab,errors}));await page.context().close();
 }}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
