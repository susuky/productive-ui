const {fs,path}= {fs:require('node:fs'),path:require('node:path')};
const {launch,editor,screens}=require('../../replay-support/editor.cjs');
const phase=process.argv[2]||'baseline',base=path.resolve(__dirname,'../..'),out=path.join(__dirname,phase);
fs.mkdirSync(out,{recursive:false});
const site=phase.startsWith('baseline')?path.join(base,'reviewed-v25/site'):path.join(base,'app/dist/editor');
const cases=phase.startsWith('baseline')?[['as','Control+z','Control+y','ctrl']]:[['as','Control+z','Control+y','ctrl'],['save','Control+z','Control+Shift+z','ctrl'],['as','Meta+z','Meta+y','meta'],['save','Meta+z','Meta+Shift+z','meta']];
const states=async p=>p.evaluate(()=>{const c=window.svgEditor.svgCanvas,t=document.getElementById('text'),v=document.querySelector('#svgcontent #verse');return {active:document.activeElement.id,mode:c.getMode(),selected:c.getSelectedElements().filter(Boolean).map(e=>e.id),value:t.value,range:[t.selectionStart,t.selectionEnd,t.selectionDirection],text:v?.textContent,xml:v?.outerHTML,undo:c.undoMgr.getUndoStackSize(),redo:c.undoMgr.getRedoStackSize()}});
(async()=>{const browser=await launch(),results=[];try{
for(const size of screens)for(const [action,undo,redo,variant] of cases){
 const errors=[],e=await editor(browser,site,size,errors),p=e.page,key=p.keyboard;const name=action+'-'+variant+'-'+size[0],events=[],row={name,size,site,action,undo,redo,events,errors,startedAt:new Date().toISOString()};
 p.on('console',m=>{if(m.text().startsWith('save26:'))events.push(JSON.parse(m.text().slice(7)))});
 try{
 await e.open(path.join(__dirname,'reed.svg'),'reed2');
 if(await p.locator('#tool_save_as').isVisible())await e.act('#main_button');
 await e.act('#tool_text');await e.act('#svgcontent #reed2');
 row.entered=await states(p);if(row.entered.active!=='text'||row.entered.mode!=='textedit')throw Error('Text entry did not focus input');
 await p.evaluate(()=>{for(const type of ['keydown','beforeinput','input','focusin','focusout'])window.addEventListener(type,v=>{const t=document.getElementById('text');console.debug('save26:'+JSON.stringify({type:v.type,key:v.key,id:v.target.id,data:v.data,trusted:v.isTrusted,active:document.activeElement.id,range:[t.selectionStart,t.selectionEnd],mode:window.svgEditor.svgCanvas.getMode()}))},true)});
 await key.press('End');await key.press('Shift+ArrowLeft');await key.insertText('q');
 row.before=await states(p);const expected=row.before.value+'ke';row.expected=expected;
 const save=async(file,how)=>{await p.locator('#tool_save').waitFor({state:'hidden'});await e.act('#main_button');const d=p.waitForEvent('download');await e.act(how==='save'?'#tool_save':'#tool_save_as');const x=await d;await x.saveAs(path.join(out,file));return x.suggestedFilename()};
 row.firstName=await save(name+'-saved.svg',action);row.saved=await states(p);
 await key.press(undo);row.undone=await states(p);await key.press(redo);row.redone=await states(p);
 await key.type('ke');row.continued=await states(p);row.passed=row.continued.value===expected&&row.continued.text?.replace(/[\r\n]/g,'')===expected&&row.continued.active==='text';
 await p.screenshot({path:path.join(out,name+'-continued.png'),caret:'initial'});
 row.lastName=await save(name+'-continued.svg','as');
 }catch(error){row.error=String(error);row.passed=false;await p.screenshot({path:path.join(out,name+'-error.png')}).catch(()=>{})}
 finally{row.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(row,null,2)+'\n');results.push(row);await p.context().close()}
 console.log(name,row.passed,row.before?.value,row.continued?.text,row.error||'');
}
}finally{await browser.close()}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({phase,site,passed:results.filter(x=>x.passed).length,total:results.length,cases:results.map(x=>({name:x.name,passed:x.passed,errors:x.errors,error:x.error}))},null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
