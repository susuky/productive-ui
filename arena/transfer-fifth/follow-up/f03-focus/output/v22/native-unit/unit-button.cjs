const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{editorContext,openEditorPage}=require("/home/nvidia/ping/productive-ui/.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/replay-support/editor.cjs")
process.chdir(__dirname)
const folder=process.argv[2]||'records',base="/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor"
fs.mkdirSync(folder,{recursive:true})
async function probe(tag,root,method,value,size){
const b=await chromium.launch({headless:true,args:['--disable-gpu']});const errors=[],out={tag,method,value,errors};
try{const cx=await editorContext(b,root,size,errors),{page:p,open,act,settle,save}=await openEditorPage(cx)
await open('Kiosk.svg','jade');await p.locator('#tool_open').first().waitFor({state:'hidden'});await act('#svgcontent #jade',size[0]<500?{position:{x:40,y:45}}:{})
const key=k=>p.keyboard.press(k)
async function get(label){await settle();const spin=await p.locator('#rect_height #downButton').evaluate(e=>[e.outerHTML.slice(0,520),e.disabled,e.getAttribute('aria-disabled'),getComputedStyle(e).pointerEvents]);const field=await p.locator('#rect_height input').inputValue().catch(()=>null);const canvas=await p.evaluate(()=>{let r=document.querySelector('#svgcontent #jade');let u=window.svgEditor.svgCanvas.undoMgr;return [r?.outerHTML,r?.getBBox().height,u.getUndoStackSize(),u.getRedoStackSize()]});out[label]={spin,field,canvas};await p.screenshot({path:folder+'/'+tag+'-'+label+'.png'})}
await get('before')
const a=await cx.newPage();await a.setContent('<textarea></textarea>');await a.locator('textarea').click();await a.keyboard.insertText(value);await a.keyboard.press('Control+a');await a.keyboard.press('Control+c');await a.close()
await act('#rect_height input');await key('Control+a');await key('Control+v');await get('draft')
if(method==='button')await act('#rect_height #downButton');else await key('ArrowDown')
await get('step')
out.saved=await save(folder+'/'+tag+'.svg');await p.locator('#tool_open').first().waitFor({state:'hidden'})
if(root!==base){await act('#tool_undo');await get('undo');await act('#tool_redo');await get('redo')}
}finally{await b.close();fs.writeFileSync(folder+'/'+tag+'.json',JSON.stringify(out,null,2));console.log(tag,out.draft?.spin,out.step?.field,out.step?.canvas,out.errors)}}
(async()=>{for(const size of [[1440,900],[390,640],[320,480]])for(const [unit,value] of [['cm','0.85cm'],['pt','1.5pt']])for(const method of ['button','key'])await probe(unit+'-'+size[0]+'-'+method,"/home/nvidia/ping/productive-ui/.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/reviewed-v22/site",method,value,size)})().catch(e=>{console.error(e);process.exitCode=1})
