const {run,fs,A,U,N}=require('./harness.cjs')
const C=['#218976','#DF633D','#525AA6'],D='#A41E62',name='Tidal Gorge',finalName='Otter Falls'
const rgb=v=>'rgb('+[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)).join(', ')+')'
const fill=v=>'[title^="Fill with '+v+' "]'
async function toggle(t,open=true){if(await t.loc('#palette-new').isVisible()!==open)await t.act('#palette-toggle')}
async function create(t){let {act,enter}=t;await toggle(t);await act('#palette-new');await enter('#palette-name',name);for(let i=0;i<C.length;i++){if(i)await act('#palette-add');await enter('[aria-label="Hex color '+(i+1)+'"]',C[i])}await act('#palette-save')}
const proj=s=>[s.name,s.size,s.palette.slice(1),s.objects.jetty?.x,s.objects.jetty?.paint,s.objects.sail?.paint]

async function test(t,mode){
let {open,shape,key,check,read,mark,shot,act,enter,loc,download,undo,redo,pick,p,width}=t
await open(U)
let initial=await mark("initial")
await toggle(t);await pick('#palette-import','runs/palette/'+width+'/otter.json');await loc(fill(D)).waitFor({state:'visible'});let im=await mark('import',true)
check('json',im.palette.slice(1),[finalName,['Standard',finalName],[D,C[0]]])
let multi=mode.startsWith('multi'),include=mode.endsWith('all'),minus=mode.endsWith('minus')
if(multi)await act('#palette-multi');else await toggle(t,false)
let set=new Set(),n=0
for(let id of (mode==='single'?['pool']:['pool','brass','plume','lamp','tide','plume',...(minus?['tide']:['brass','plume',...(include?['pool']:[])])])){
let obj=({brass:'lantern',lamp:'lantern',pool:'coast',tide:'coast'})[id]||id
await shape(id,!multi&&n>0)
if(set.has(obj))set.delete(obj);else set.add(obj)
let tag='touch'+(++n)+'-'+id,s=await mark(tag);check(tag,[...s.selected].sort(),[...set].sort())
}
if(!multi)await toggle(t)
let pre=await mark("selected",true);await act(fill(D));let post=await mark("applied",true)
let ids=['jetty','sail','brass','lamp','lantern','plume','coast','pool','tide','mist','fern','ash','reeds'];let project=s=>ids.map(i=>[i,s.objects[i].paint,s.objects[i].content,s.objects[i].x,s.objects[i].y])
for(let id of ids){let object=({brass:'lantern',lamp:'lantern',pool:'coast',tide:'coast',mist:'coast'})[id]||id
let a=initial.objects[id],b=post.objects[id];check('paint-'+id,[...b.paint,b.content,b.x,b.y],[set.has(object)&&id!=='lantern'?rgb(D):a.paint[0],a.paint[1],a.content,a.x,a.y])}
check('one-step',post.history[0],pre.history[0]+1)
await toggle(t,false);await undo();let u=await mark('undone',true);check('undo',project(u),project(pre));await redo();let r=await mark('redone',true);check('redo',project(r),project(post))
await download('swatched')
await shape('jetty');await key("ArrowRight");let s=await mark("move");check("continue",+s.objects.jetty.x,13);await download('next','#tool_save')
}
let tasks={};for(let mode of ['single','multi-all','multi-skip','shift-all','shift-skip','multi-minus','shift-minus'])tasks['color-'+mode]=t=>test(t,mode)
run(tasks)