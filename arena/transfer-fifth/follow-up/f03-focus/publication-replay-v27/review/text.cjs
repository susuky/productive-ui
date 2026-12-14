const {run,A,U,N}=require('./harness.cjs')
const {caseMeta,edit,glyph,layout,norm,replace}=require('./direct.cjs')
async function verify(t,id,mod,file=U){
let {read,mark,check,act,point,drag,abs,open,key,k,ime,im,loc,shape,undo,redo,download,cdp}=t
const shortcut=op=>key(mod+'+'+op)
await open(file);await edit(t,id);let b=await mark('base')
let child=caseMeta[id][0],offset=b.text[0].indexOf(caseMeta[id][1])
let sel=async(start,end)=>{await key('Home');for(let j=0;j<start;j++)await key('ArrowRight');for(let j=0;j<Math.abs(end-start);j++)await key('Shift+'+(end>start?'ArrowRight':'ArrowLeft'))}
let same=(s,q,tag,history=true)=>{check(tag+'-selection',s.text,q.text);check(tag+'-layout',layout(s,id),layout(q,id));if(history)check(tag+'-undo-depth',s.history[0],q.history[0])}
let typed=(pre,s,c,tag,n=1)=>{let content=replace(pre.text,c),pos=pre.text[1]+c.length;check(tag+'-textbox',s.text.slice(0,3),[content,pos,pos]);check(tag+'-svg',norm(s.objects[id]?.content||''),content);check(tag+'-one',s.history[0],pre.history[0]+n)}
await sel(offset+5,offset+2);let selected=await mark('backward',true);check('backward',selected.text.slice(1),[offset+2,offset+5,'backward'])
await im(['ㄏ','ㄏㄨ','ㄏㄨㄟ']);await mark('composing');await im(['']);let cancel=await mark('canceled',true);same(cancel,selected,'cancel')
await k.type('W');let actual=await mark('typing-after-cancel');typed(selected,actual,'W','immediate')
await shortcut('z');let u=await mark("undo-first");same(u,selected,'undo-replace')
await ime('');let again=await mark('cancel2');same(again,u,'cancel-again')
await ime('如');let c=await mark('committed');typed(u,c,'如','commit')
await ime('山','ㄕ');let d=await mark('second',true);typed(c,d,'山','adjacent')
await shortcut('z');let z=await mark('z');same(z,c,'z')
await shortcut('z');let zz=await mark('zz');same(zz,selected,'zz')
await shortcut('y');let y=await mark('y');same(y,c,'y')
await shortcut('Shift+z');let sy=await mark('shiftZ');same(sy,d,'sy')
await k.type('kk');let r=await mark('repeat');typed(d,r,'kk','repeat',2)
await shortcut("z");let proof=await mark('undosame');await k.type('L');let l=await mark('branch');typed(proof,l,'L','branch');check('discard-redo',l.history[1],0)
await shortcut('y');same(await mark('no-redo'),l,'discarded')
await sel(offset+1,offset+3);let f=await mark('forward',true);await ime('');let fc=await mark('forward-cancel');same(fc,f,'forward-cancel');await ime('渡','ㄉ');let g=await mark('forward-input');typed(f,g,'渡','forward')
await shortcut('z');same(await mark('forward-undo'),f,'f-undo')
await shortcut('Shift+z');same(await mark('forward-redo'),g,'f-redo')
await download('composition')
await key('Escape');let canvas=await mark('canvas');await shortcut('z');let zcan=await mark('canvasZ');check('canvas-z',layout(zcan,id),layout(f,id));await shortcut('y');check('canvas-y',layout(await mark('canvasY'),id),layout(g,id))
await shortcut('z');await shortcut('Shift+z');check('canvas-shift-z',layout(await mark('canvas-shift'),id),layout(g,id))
await undo();let tb=await mark("toolbar-undo");check('tb-z',layout(tb,id),layout(f,id))
await edit(t,id,1.23);await shortcut('y');let rek=await mark('re-enter-redo');check('reenter',layout(rek,id),layout(g,id))
await k.type('m');let m=await mark('re-enter-type');typed(rek,m,'m','re-entry')
await undo();let iu=await mark('toolbar-in');check('undo-in',layout(iu,id),layout(rek,id))
await redo();let ir=await mark('toolbar-redo');check('redo-in',layout(ir,id),layout(m,id))
await download('resumed','#tool_save')
}
async function ordinary(t,id,file){
let {read,mark,check,act,open,key,k,shape,undo,redo,download,point,abs}=t;await open(file)
await shape('sail');await key('ArrowRight');await edit(t,id,2.7);let start=await mark('begin')
await key('Control+z');let prior=await mark('other-z');check('other-z',prior.text,start.text);check('object-z',prior.objects.sail.x,'94')
await key('Control+y');let again=await mark('other-y');check('other-y',again.text,start.text);check('object-y',again.objects.sail.x,'95')
let cycle=async(tag,op,c)=>{
let a=await mark('pre-'+tag);await op();let b=await mark(tag,true)
let expected=typeof c==='function'?c(a.text):replace(a.text,c);check(tag+'-result',[b.text[0],norm(b.objects[id].content)],[expected,expected]);check(tag+'-step',b.history[0],a.history[0]+1)
await key('Control+z');let u=await mark(tag+'-undo');check(tag+'-undo',u.text,a.text);check(tag+'-layout',layout(u,id),layout(a,id))
await key('Control+Shift+z');let r=await mark(tag+'-redo');check(tag+'-redo',r.text,b.text);check(tag+'-redolayout',layout(r,id),layout(b,id))
}
await cycle('repeat',()=>k.type('e'),'e')
await key("ArrowLeft");await cycle("mid",()=>k.type("P"),'P')
await cycle("delete",()=>key("Delete"),a=>a[0].slice(0,a[1])+a[0].slice(a[1]+1))
await cycle("backspace",()=>key("Backspace"),a=>a[0].slice(0,a[1]-1)+a[0].slice(a[1]))
await key('Shift+ArrowLeft');await key('Shift+ArrowLeft');let s=(await read()).text,cut=s[0].slice(s[1],s[2])
await cycle("cut",()=>key('Control+x'),'')
await key("ArrowRight");await cycle("paste",()=>key('Control+v'),cut)
await key("Shift+ArrowRight");await cycle('forward',()=>k.type("J"),"J")
if(id!=='reeds'){
await key("Home");for(let i=0;i<8;i++)await key('ArrowRight');for(let i=0;i<7;i++)await key("Shift+ArrowRight")
let cr=await mark("cross",true);check('crossRows',cr.cursor.find(e=>e[0]==='text_selectblock')?.[1]?.[3]>32,true)
await cycle('replace-cross',()=>k.type('R'),'R');await key("Control+z");await mark("cross-restored",true)}
await download('edited')
}
async function fresh(t){
let {read,mark,check,act,open,key,k,shape,undo,redo,download,point,abs,ime}=t
await act("#tool_text");await point(await abs(29,87));await k.type('Ripple444');let a=await mark('rapid',true)
let id=a.selected[0];check('rapid',a.objects[id]?.content,'Ripple444')
await key("ArrowLeft");await key("ArrowLeft");await ime('泉','ㄑ');let b=await mark('ime');check('insert',b.objects[id]?.content,'Ripple4泉44')
await key('Control+z');let u=await mark('undo');check('undo',u.objects[id]?.content,'Ripple444')
await key('Control+y');await k.type('x');let d=await mark('resume');check('continue',d.objects[id]?.content,'Ripple4泉x44')
await download('created');await key("Control+z");let z=await mark('after-export');check('after-export',z.objects[id]?.content,'Ripple4泉44')
await key("Control+Shift+z");let r=await mark('again');check('again',r.objects[id]?.content,d.objects[id]?.content)
await download('next','#tool_save')
}
let tasks={fresh}
for(let mod of ['Control','Meta'])for(let id of ['reeds','coast','orchid'])tasks['ime-'+mod+'-'+id]=t=>verify(t,id,mod)
for(let id of ['reeds','coast','orchid'])tasks['type-'+id]=t=>ordinary(t,id,A)
run(tasks)