const b=require('./base.cjs'),{fs,path,launch,editor,openEditorPage,site,snapshot,selection}=b
function util(e) {
const {p,ctx,prefix,act,settle,key,touch,w,focus,loc,say,ss,size,errors,state}=e, k=p.keyboard, c=ctx.newCDPSession(p),data=[],downloads=[]
const hist=async()=> (await state()).history, sel=()=>selection(p), shot=async(name)=>ss(name)
function record(test,o={}){let row={test,...o};data.push(row);fs.appendFileSync(prefix+'.jsonl',JSON.stringify(row)+'\n');return row}
async function field(id,value,commit='Enter',how='type'){
let s='#'+id+' input';await act(s);await key('Control+a');if(how==='paste'){let board=await ctx.newPage(); await board.setContent('<textarea autofocus></textarea>');await board.locator('textarea').click();await board.keyboard.insertText(value);await board.keyboard.press('Control+a');await board.keyboard.press('Control+c');await board.close();await p.bringToFront();await act(s);await key('Control+a');await key('Control+v')}else if(how==='insert')await k.insertText(value);else await k.type(value)
if(commit){if(commit.startsWith('#'))await act(commit);else await key(commit)}
}
async function menu(a){if(!await loc(a).isVisible())await act('#main_button');await act(a)}
async function download(tag,action='#tool_save_as'){let name=prefix+'-'+tag+(action==='#palette-export'?'.json':'.svg'),d=p.waitForEvent('download',{timeout:5500}).catch(()=>null);if(action==='#palette-export')await act(action);else await menu(action);let transfer=await d;if(!transfer)throw Error('download missing: '+name);await transfer.saveAs(name);let out={name,suggested:transfer.suggestedFilename(),action};downloads.push(out);record('download',out);return name}
async function reopen(file,id='fir',doMore=null){let browser=await launch();try{let f=await editor(browser,site,size,errors);await f.open(file,id);let result=await f.page.locator('#svgcontent').evaluate(e=>e.outerHTML);if(doMore)await doMore(f);record('reopen',{file,xml:result});return result}finally{await browser.close()}}
async function glyph(id,n,t=.23){return loc('#svgcontent #'+id).evaluate((e,[n,t])=>{let r=e.getExtentOfChar(n),ctm=e.getScreenCTM(),f=(x,y)=>new DOMPoint(x,y).matrixTransform(ctm),a=f(r.x+r.width*t,r.y+r.height*.54),b=f(r.x,r.y),d=f(r.x+r.width,r.y+r.height);return {x:a.x,y:a.y,left:b.x,right:d.x,top:b.y,bottom:d.y,hit:document.elementFromPoint(a.x,a.y)?.id}},[n,t])}
async function point({x,y},count=1){if(touch){for(let i=0;i<count;i++)await p.touchscreen.tap(x,y)}else await p.mouse.click(x,y,{clickCount:count})}
async function drag(a,b){if(touch){let dev=await c;let fire=(type,x,y)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:3,radiusX:2,radiusY:2}]});await fire('touchStart',a.x,a.y);for(let i=1;i<=9;i++)await fire('touchMove',a.x+(b.x-a.x)*i/9,a.y+(b.y-a.y)*i/9);await fire('touchEnd')}else{await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:9});await p.mouse.up()}}
async function edit(id,n=0,t=.25){await act('#tool_text');await point(await glyph(id,n,t));await settle()}
async function tx(label,id='verse',more={}){let r=await p.evaluate(id=>{const e=document.querySelector('#svgcontent #'+id),t=document.getElementById('text'),c=document.querySelector('#text_cursor'),s=document.querySelector('#text_selectblock'),box=o=>{if(!o)return null;let r=o.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},sub=e?Array.from(e.children):[];return {active:document.activeElement.id,field:t.value,a:t.selectionStart,b:t.selectionEnd,dir:t.selectionDirection,text:e?.textContent,sub:sub.map(x=>[x.id,x.textContent,box(x)]),xml:e?.outerHTML,cursor:box(c),highlight:box(s),sel:window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(x=>x.id),undo:window.svgEditor.svgCanvas.undoMgr.getUndoStackSize(),redo:window.svgEditor.svgCanvas.undoMgr.getRedoStackSize()}},id);record(label,{...r,...more});return r}
const ime=async text=>(await c).send("Input.imeSetComposition",{text,selectionStart:text.length,selectionEnd:text.length}), submit=async text=>(await c).send("Input.insertText",{text})
const history=async(direction)=>{await act('#tool_'+direction);await settle()}
return {...e,k,c,data,downloads,hist,sel,record,shot,field,menu,download,reopen,glyph,point,drag,edit,tx,ime,submit,history}
}
module.exports={...b,util}
