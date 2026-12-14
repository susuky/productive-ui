const {run,A,U,N}=require('./harness.cjs')
const caseMeta={coast:['pool','Willow hazel','Willow'],orchid:['fern','Nettle mint','Nettle'],reeds:['reeds','seeeed','seeeed'],beads:['beads','PIER34','PIER34']}
async function glyph(t,id,i=.24){
let [child]=caseMeta[id]
return await t.loc('#svgcontent #'+child).evaluate((e,i)=>{
let j=Math.floor(i),f=i-j,a=e.getStartPositionOfChar(j),b=e.getEndPositionOfChar(j),p=new DOMPoint(a.x*(1-f)+b.x*f,a.y-6).matrixTransform(e.getScreenCTM())
return[p.x,p.y]},i)}
const norm=s=>s.replace(/[\r\n]/g,'')
const layout=(s,id)=>[id,...(id==='coast'?['pool','tide','mist']:id==='orchid'?['ash','fern']:[])].map(j=>{let a=s.objects[j]||{};return [a.content,a.x,a.y,a.dx,a.dy,a.paint]})
const replace=(s,c)=>s[0].slice(0,s[1])+c+s[0].slice(s[2])
async function edit(t,id,i=2.2){await t.act('#tool_text');await t.point(await glyph(t,id,i))}
async function target(t,file,id){
let {open,k,key,point,act,read,mark,check,drag,download,undo,redo,shot}=t
await open(file);let a=await mark("opened"),[child,word,leading]=caseMeta[id]
await edit(t,id,2.2);let b=await mark("start");let offset=b.text[0].indexOf(word)
check('start',b.focus,['text']);check('offset',b.text.slice(1,3),[offset+2,offset+2])
for(let k of ['Home','ArrowRight','End','ArrowLeft'])await key(k)
let nav=await mark('nav');check('nav',layout(nav,id),layout(a,id));check('nav-history',nav.history,a.history)
for(let [pos,n] of [[1.2,1],[1.8,2],[4.2,4],[4.85,5]]){
let xy=await glyph(t,id,pos);await point(xy);let m=await mark('tap'+pos,pos===4.2)
check('tap'+pos,m.text.slice(1,3),[offset+n,offset+n]);let screen=m.cursor.find(e=>e[0]==='text_cursor')?.[1];let dest=await glyph(t,id,n)
check('cursor'+pos,screen,dest,!!screen&&Math.abs(screen[0]-dest[0])<1.5&&screen[1]<=dest[1]&&screen[1]+screen[3]>=dest[1])
}
await drag(await glyph(t,id,5.79),await glyph(t,id,1.12));let r=await mark('drag',true)
check('drag',r.text.slice(1,3),[offset+1,offset+6])
await point(await glyph(t,id,2.67),2);let dbl=await mark('word',true);check('double',dbl.text[0].slice(dbl.text[1],dbl.text[2]),leading)
await k.type('Ox');let z=await mark('replace',true);check('replace',z.objects[child]?.content,word.replace(leading,'Ox'))
await key('Control+z');let u1=await mark('undo-1');check('undo-key',u1.objects[child]?.content,word.replace(leading,'O'))
await key('Control+z');let u2=await mark('undo-2',true);check('undo-layout',layout(u2,id),layout(a,id));check('undo-sel',u2.text,dbl.text)
await key('Control+y');await key('Control+Shift+z');let re=await mark('redo');check('redo',layout(re,id),layout(z,id));check('redo-sel',re.text,z.text)
await k.type('Y');let y=await mark('continue');check('continue',y.objects[child]?.content,word.replace(leading,'OxY'))
await download('glyphs');await key('Control+z');let end=await mark('after-save-undo');check('after-save-undo',layout(end,id),layout(z,id));await key('Control+y');await mark('after-save-redo');await download('again','#tool_save')
}
let tasks={}
for(let [source,file] of [['up',U],['new',N],['compact',A]])for(let id of ['coast','orchid'])tasks['direct-'+source+'-'+id]=t=>target(t,file,id)
module.exports={caseMeta,edit,glyph,layout,norm,replace}
if(require.main===module)run(tasks)