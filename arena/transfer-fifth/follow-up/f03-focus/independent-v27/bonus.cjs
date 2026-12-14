const {run,fs,A,U,N}=require('./harness.cjs')
const C=['#218976','#DF633D','#525AA6'],D='#A41E62',name='Tidal Gorge',finalName='Otter Falls'
const rgb=v=>'rgb('+[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)).join(', ')+')'
const fill=v=>'[title^="Fill with '+v+' "]'
async function toggle(t,open=true){if(await t.loc('#palette-new').isVisible()!==open)await t.act('#palette-toggle')}
async function create(t){let {act,enter}=t;await toggle(t);await act('#palette-new');await enter('#palette-name',name);for(let i=0;i<C.length;i++){if(i)await act('#palette-add');await enter('[aria-label="Hex color '+(i+1)+'"]',C[i])}await act('#palette-save')}
const proj=s=>[s.name,s.size,s.palette.slice(1),s.objects.jetty?.x,s.objects.jetty?.paint,s.objects.sail?.paint]

const {edit,glyph,layout}=require('./direct.cjs')
async function paletteCaret(t){
let {open,mark,key,k,shape,act,read,check,download,ime,undo,redo}=t
await open(U);await create(t);await toggle(t,false)
await edit(t,'coast',3.23);await key("Shift+ArrowRight");await key("Shift+ArrowRight")
let a=await mark("selected",true);await key('Control+z');let z=await mark("palette-z");check('selection-z',z.text,a.text);check('palette-z',z.palette[1],"Standard")
await key('Meta+Shift+z');let r=await mark("palette-y");check('palette-y',r.palette[1],name);check('selection-y',r.text,a.text)
await ime("菱",'ㄌ');let i=await mark('commit');check('continued',i.objects.pool?.content,'Wil菱w hazel')
await act("#tool_select");await t.point(await t.abs(193,221));let ex=await mark('canvas')
check('canvas-focus',ex.focus,['body'])
await key("Meta+z");let u=await mark("undo");check('undone',layout(u,'coast'),layout(a,'coast'));await key("Meta+y");let y=await mark('redo');check('redone',layout(y,'coast'),layout(i,'coast'))
await key("Control+z");await key("Control+Shift+z");let s=await mark("shiftRedo");check('shift',layout(s,'coast'),layout(i,'coast'))
await download('mixed')
}
async function zero(t){
let {open,shape,mark,check,field,download,undo,redo,act}=t;await open();await shape('jetty')
await field('rect_width','0','Enter');let z=await mark('zero');check('zero',+z.objects.jetty.width,0)
await download('zero');await undo();let u=await mark('undo');check('undo',+u.objects.jetty.width,58)
await redo();let r=await mark("redo");check('redo',+r.objects.jetty.width,0)
await shape('sail');await field("rect_height","-0.7cm","Enter");let n=await mark("negative");check("reject",+n.objects.sail.height,33)
await field('rect_height','0.15','Tab');let x=await mark('height');check("height",+x.objects.sail.height,.15);await download("both")
}
async function bounds(t){let {open,shape,key,k,field,act,loc,read,mark,check,undo,redo,download}=t
await open()
for(let [v,end] of [['178.27','ArrowUp'],['-179.38','ArrowDown'],['176.113',()=>act('#angle #upButton')],['-178.861',()=>act('#angle #downButton')]]){
await shape("jetty");let a=await mark('before-'+v);await field("angle",v,end);let x=await mark('after-'+v)
let angle=s=>parseFloat((s.objects.jetty.transform||'').replace(/^rotate\(/,''))||0
check(v,angle(x),Number(v),Math.abs(angle(x)-Number(v))<.001);check(v+'step',x.history[0],a.history[0]+1)
if(x.history[0]!==a.history[0]){await undo();let u=await mark(v+'undo');check(v+'undo',angle(u),angle(a));await redo();let r=await mark(v+'redo');check(v+'redo',angle(r),angle(x))}
await download('rotate-'+v)
}}
run({paletteCaret,zero,bounds})