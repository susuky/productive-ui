const {run,A,B,U,N}=require('./harness.cjs')
const {glyph,edit}=require("./direct.cjs")
async function cancel(t){
let {open,p,act,cdp,read,check,mark,shape,key,download,events}=t
await open();await shape('jetty');await key('ArrowDown')
let a=await mark('current');await cdp.send("Page.setInterceptFileChooserDialog",{enabled:true})
await act('#main_button');let loop=new Promise((r,j)=>cdp.once('Page.fileChooserOpened',r))
await act('#tool_open');let received=await loop;t.out.chooser=received
await cdp.send('DOM.setFileInputFiles',{files:[],backendNodeId:received.backendNodeId})
let b=await mark("cancel",true);check('native-cancel',events.slice(a.ev).some(e=>e[1]==='cancel'&&e[2]),true)
check("retained",[b.objects,b.history,b.name,b.size],[a.objects,a.history,a.name,a.size]);await cdp.send('Page.setInterceptFileChooserDialog',{enabled:false})
await download('retained')
}
async function repeat(t){
let {open,p,act,key,check,mark,shape,download,out}=t
for(let i=0;i<6;i++){let f=i%2===0?A:B,id=i%2===0?'jetty':'berry';await open(f,id)
if(i%3===1){await act('#main_button');await p.waitForFunction(()=>document.querySelector('#tool_clear').matches(':focus-within'));await key("Escape")}
let act1=i%3===0?'#tool_save':'#tool_save_as';await download('open'+i,act1,async()=>{await key('Control+z');let b=await mark('undo'+i);check('undo'+i,b.name,i===0?'untitled.svg':i%2===0?'Sky-Berries.svg':'Pine-Ridge.svg');await key(i%2?'Meta+Shift+z':'Control+y');let a=await mark('redo'+i);check('redo'+i,a.name,f.split('/')[1])});check('file'+i,out.downloads.at(-1).name,f.split('/')[1])
await download('second'+i,act1==='#tool_save'?'#tool_save_as':'#tool_save')
}
await shape('berry');await key("ArrowRight");let q=await mark("next");check('continuation',q.objects.berry.cx,'138');await download('last')}
async function nativeId(t){
let {open,shape,act,key,k,check,mark,read,undo,redo,download,events}=t;await open();await shape("jetty")
let name='jetty'
for(let [id,a,b,end] of [['elem_id','paleMoth','indigoPine','Enter'],['elem_class','lighthouse','otterClub','Tab']]){
let attr=id==='elem_id'?'id':'class'
await t.field(id,a,'Enter')
let first=await mark('first-'+a)
if(id==='elem_id')name=a
check('first-'+id,first.objects[name]?.[attr],a)
await act('#'+id+' input');await key('Control+a');await k.type(b);await key(end)
let r=await mark('retype-'+id,true)
let newName=id==='elem_id'?b:name;check('replace-'+id,r.objects[newName]?.[attr],b)
t.out['native_'+id]=events.slice(first.ev).filter(e=>e[1]==='input'||e[1]==='touchstart'||e[1]==='focusin'||e[1]==='pointerdown').slice(0,7)
await undo();let u=await mark('undo-'+id);check('undo-'+id,u.objects[name]?.[attr],a)
await redo();let d=await mark('redo-'+id);check('redo-'+id,d.objects[newName]?.[attr],b);name=newName;await shape(name)
}
await download('attributes');await key('Meta+z');let u=await mark("save-z");check('save-z',u.objects[name]?.class,'lighthouse');await key('Meta+y');let r=await mark("save-y");check('save-y',r.objects[name]?.class,'otterClub');await download('again','#tool_save')
}
async function triple(t){
let {open,act,point,mark,read,check,key,k,download}=t;await open(U);await edit(t,'coast',1.22)
let a=await mark('start');await point(await glyph(t,'coast',3.22),3);let b=await mark('triple',true)
check("triple",b.text.slice(1,3),[0,a.text[0].length]);await k.type('Wave');let c=await mark('new',true);check('replace',c.objects.coast.content,'Wave')
for(let i=0;i<4;i++)await key('Control+z')
let d=await mark('undo');check('undo',d.objects.coast.content,a.objects.coast.content)
await download('original')
}
async function back(t){
let {open,shape,key,mark,read,check,act,download}=t;await open();await shape('jetty');await key('ArrowRight');await key('ArrowDown')
for(let i=0;i<65;i++){await key('Tab');if((await read()).focus[0]==='tool_undo')break}
for(let k of ['Enter','Space','Tab','Enter','Space','Escape'])await key(k)
let a=await mark('escape');await shape('sail');await key('ArrowRight');let b=await mark('move');check('exit-then-move',+b.objects.sail.x,95)
await act('#tool_undo');let u=await mark('undo');await act('#tool_redo');let r=await mark('redo')
check('canvas',[a.focus,u.focus,r.focus],[['body'],['body'],['body']]);await shape('sail');await key('ArrowDown');let d=await mark('more');check('nudge',+d.objects.sail.y,18);await download('keyboard')
}
run({nativeId,repeat,triple,back,cancel})