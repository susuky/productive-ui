const {run,A,U,N}=require('./harness.cjs')
async function runPos(t,file,id){
let {act,open,mark,shape,key,k,abs,point,drag,undo,redo,read,check,field,download,loc}=t;await open(file);let child=({beads:'beads',coast:'pool',orchid:'fern'})[id]
let coords=async()=>loc('#svgcontent #'+id).evaluate(e=>Array.from({length:e.getNumberOfChars()},(_,i)=>{let {x,y}=e.getStartPositionOfChar(i);return [x,y]}))
let within=(a,b)=>a.length===b.length&&a.every((p,i)=>p.every((v,j)=>Math.abs(v-b[i][j])<.02))
let move=async(tag,action,x,y)=>{
let a=await read()
if(!a.selected.includes(id)) {if(id==='beads')await point(await abs(+a.objects[id].x.split(/[ ,]+/)[1]+5,+a.objects[id].y.split(/[ ,]+/)[1]-7));else await shape(child)}
let before=await mark('before-'+tag),pre=await coords()
let box=await loc('#'+id).evaluate(e=>{let {x,y}=e.getBBox();return [x,y]})
if(action==="drag"){let pt=pre.find(p=>p[0]>=40&&p[0]<=80);let b=await abs(pt[0]+4,pt[1]-5);await drag(b,[b[0]+x,b[1]+y])}
else if(action==='field'){let attr=x?'selected_x':'selected_y',val=Number(await loc('#'+attr+' input').inputValue());console.log(t.width,id,attr,val,box,pre[0]);await field(attr,String(val+(x||y)),x?'Enter':'Tab')}
else await key(action)
let state=await mark(tag,true),post=await coords();let expected=pre.map(p=>[p[0]+x,p[1]+y])
check(tag+'-delta',post,expected,within(post,expected));check(tag+'-step',state.history[0],before.history[0]+1)
if(state.history[0]>before.history[0]){await undo();let b=await mark(tag+'-undo');let c=await coords();check(tag+'-undo',c,pre,within(c,pre));await redo();await mark(tag+'-redo');c=await coords();check(tag+'-redo',c,post,within(c,post))}
await download(tag)
}
await move('arrows','ArrowRight',1,0);await move('drag','drag',14,-9);await move('editX','field',7.25,0);await move('editY','field',0,-4.5)
}
let tasks={};for(let [src,file] of [['up',U],['own',A],['now',N]])for(let id of ['beads','coast','orchid'])tasks['position-'+src+'-'+id]=t=>runPos(t,file,id)
run(tasks)