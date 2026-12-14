const {run,art,screens,util,fs,path,launch,editor,site,openEditorPage}=require('./util.cjs')
async function palette(e){let {open,act,loc,p,prefix,shape,record,hist,sel,key,k,say,w,ctx,settle,download,ss,history,focus,size,errors}=util(e)
await open(art,'fir');await shape('fir');await act('#palette-toggle')
const replace=async(s,v)=>{await act(s);await key('Control+a');await k.insertText(v)},edit=async f=>{await act('#palette-edit');await f();await act('#palette-save')},toggle=()=>act('#palette-toggle')
const data=async(label,pg=p)=>{let x=await pg.evaluate(()=>{let e=document.getElementById('fir'),list=document.getElementById('palette-list'),c=window.svgEditor.svgCanvas;return {name:list.value,names:[...list.options].map(o=>o.value),colors:[...document.querySelectorAll('#palette-swatches [data-color]')].map(o=>o.dataset.color).slice(0,5),fill:e?.getAttribute('fill'),x:e?.getAttribute('x'),y:e?.getAttribute('y'),undo:c.undoMgr.getUndoStackSize(),redo:c.undoMgr.getRedoStackSize(),cmd:c.undoMgr.getNextUndoCommandText(),active:document.activeElement.id}});record(label,x);say(label,[x.name,x.colors.join('/'),x.fill,x.x,x.y,x.undo,x.redo,x.cmd]);return x}
let importJSON=async(page,action,file)=>{let c=page.waitForEvent('filechooser');await action('#palette-import');await(await c).setFiles(path.resolve(file));await page.waitForFunction(()=>document.getElementById('palette-list').value!=='Standard');await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
const sw=v=>'#palette-swatches [data-color="'+v+'"]',hex=n=>'[aria-label="Hex color '+n+'"]'
await data('start');await act('#palette-new');await replace('#palette-name','Lichen '+w);await replace(hex(1),'#7D3F96');await act('#palette-add');await replace(hex(2),'#E86B51');await act('#palette-add');await replace(hex(3),'#297562');await ss('new');await act('#palette-save');await data('create')
await act(sw('#E86B51'));await data('fill')
await edit(()=>replace('#palette-name','烏梅 '+w));await data('rename')
await toggle();await shape('fir');await key('ArrowRight');await toggle();await data('move')
await edit(()=>replace(hex(2),'#26A9B7'));await data('recolor');await edit(()=>act('[aria-label="Move color 3 up"]'));await data('order');await act(sw('#297562'));await data('green');await edit(()=>act('[aria-label="Remove color 1"]'));await data('remove')
let file=await download('swatches','#palette-export');say('JSON',JSON.parse(fs.readFileSync(file,'utf8')))
await edit(async()=>{});await data('unchanged');await ss('after')
await importJSON(p,act,file);await data('duplicate');await act('#palette-edit');await act('#palette-delete');await act('#palette-delete');let last=await data('delete')
for(let i=0;i<last.undo-1;i++){await history('undo');await data('undo'+i)}
for(let i=0;i<last.undo-1;i++){await history('redo');await data('redo'+i)}
await ss('end');let fresh=await openEditorPage(ctx);await fresh.act('#palette-toggle');await data('sameStorage',fresh.page);await fresh.page.close()
await toggle();let svg=await download('history');let browser=await launch();try{let a=await editor(browser,site,size,errors);await a.open(svg,'fir');await a.shape('lake');await a.act('#palette-toggle');await importJSON(a.page,a.act,file);await data('import',a.page);await a.act(sw('#26A9B7'));await a.act('#palette-toggle');let s=prefix+'-imported.svg',name=await a.save(s);record('download',{name:s,suggested:name,action:'import + apply'});say('imported',name,await a.page.locator('#lake').getAttribute('fill'));await a.page.screenshot({path:prefix+'-imported.png'})}finally{await browser.close()}}
run(palette,{sizes:screens,name:'pal'})
