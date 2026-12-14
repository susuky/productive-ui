const {run,A,B,U,N,fs}=require('./common.cjs')
const stage={a:['Pine-Ridge.svg',['218','304'],['Rivers'],'jetty'],b:['Sky-Berries.svg',['192','174'],['Gravel','Sky'],'berry'],blank:['untitled.svg',['640','480'],['Layer 1'],null]}
async function doc(t,withB,action,esc){
let {open,act,check,download,key,mark,undo,redo,shape,p,out}=t
let branch=withB?'b':'a',prior=withB?'a':'blank'
let verify=async(tag,id)=>{let [name,sz,layers,object]=stage[id],s=await mark(tag);check(tag,[s.name,s.size,s.layers.map(l=>l[0]),object?!!s.objects[object]:!Object.keys(s.objects).length],[name,sz,layers,true])}
await verify('blank','blank')
if(withB){await open();await verify('beforeB','a')}
await open(withB?B:A,withB?'berry':'jetty')
if(esc){await act('#main_button');await t.p.waitForFunction(()=>document.activeElement?.id==='tool_clear'||document.activeElement?.shadowRoot?.activeElement?.id==='tool_clear'||document.querySelector('#tool_clear')?.matches(':focus-within'));await key('Escape')}
await download('immediate',action,async()=>{await key('Control+z');await verify('immediateUndo',prior);await key("Control+y");await verify("immediateRedo",branch);await key('Control+z');await key("Control+Shift+z");await verify('immediateShiftRedo',branch)})
check('filename-1',out.downloads[0].name,stage[branch][0])
await download('again',action==='#tool_save_as'?'#tool_save':'#tool_save_as',async()=>{await undo();await verify('toolbarUndo',prior);await redo();await verify('toolbarRedo',branch)})
check('filename-2',out.downloads[1].name,stage[branch][0])
let before=await mark('beforeCancel');await open(null);let after=await mark('afterCancel',true)
check('cancel',[after.name,after.size,after.layers,after.objects,after.history],[before.name,before.size,before.layers,before.objects,before.history])
let obj=withB?'berry':'jetty',attr=withB?'cx':'x';await shape(obj);let x=(await mark('selected')).objects[obj][attr];await key("ArrowRight");let e=await mark('edited');check('edit',+e.objects[obj][attr],+x+1)
await download('after-edit','#tool_save_as',async()=>{await key('Control+z');let u=await mark('undo-edit');check('undo-edit',u.objects[obj][attr],x);await key('Control+y');let r=await mark('redo-edit');check('redo-edit',r.objects[obj][attr],e.objects[obj][attr]);if(!r.selected.length)await shape(obj);await key('ArrowRight');let q=await mark('continue-edit');check('continue-edit',+q.objects[obj][attr],+x+2)})
await download('continued','#tool_save')
}
let tasks={}
for(let ab of [false,true])for(let action of ['#tool_save','#tool_save_as'])for(let esc of [false,true])tasks['visible-'+(ab?'AB':'A')+(action.endsWith('as')?'-as':'-save')+(esc?'-esc':'')]=t=>doc(t,ab,action,esc)
run(tasks)