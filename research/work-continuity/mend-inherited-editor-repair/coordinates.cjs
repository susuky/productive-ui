const {run,snapshot,shot,write,btn,log,dest,rev,assert,hold,temp,final,spaced,time,dlg,start,field,note,details,openS,openN,wait,press,xS,xN,saveS,saveN,discard,undo,expand,edit,jot,files,download,loadFile,record,shared,expected,check,verify,reload,checkS,checkN,allchecks}=require('./helpers.cjs')
run(async via=>{
const ctx=await via.context(),p=await via.page(ctx),base=await download(p,'base');await ctx.close()
const cases=[]
async function setViews(a,b,c){await a.getByRole('combobox').selectOption({label:'Elliot Green'});await btn(b,/^Overlaps/).click();await c.getByRole('combobox').selectOption({label:'Priya Shah'});await wait(a)
const views=(await Promise.all([a,b,c].map(async p=>({volunteer:await p.getByRole('combobox').inputValue(),overlapsOnly:(await btn(p,/^Overlaps/).getAttribute('aria-pressed'))==='true',openNotes:[]}))))
return views}
async function exports3(pages,views,n,tx,s,nd){
await wait(pages[2],140)
const files=await Promise.all(pages.map((p,i)=>download(p,n+'-'+'ABC'[i])))
const changes=typeof tx==='function'?tx(files[0]):tx;const target=expected(base,changes,s,nd)
for(const [i,w]of files.entries()){
check(n+'-state-'+'ABC'[i],shared(w),target)
check(n+'-view-'+'ABC'[i],w.view,views[i])
}
check(n+'-common',files.map(shared),[0,1,2].map(()=>shared(files[0])));return changes}
for(let round=0;round<8;round++){
const name='click-'+String(round+1).padStart(2,'0')
cases.push([name,async(a,n,ctx)=>{
const b=await via.page(ctx),c=await via.page(ctx),pages=[a,b,c],views=await setViews(a,b,c)
const when='12:'+String(32+round),text='  相鄰儲存 '+(round+1)+'\n  café  '
await edit(a,when);await jot(b,text);await wait(a,120)
const left={start:when},right={notes:text}
await verify(c,n+'-ready',base,[],left,text)
const coords=new Map()
for(const p of [a,b]){const box=await btn(p,p===a?'Save':'Save note').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;coords.set(p,{x,y});await p.mouse.move(x,y)}
await Promise.all([a,b].map((p,i)=>snapshot(p,n+'-before-'+'AB'[i])))
const order=round%2?[b,a]:[a,b],gap=[0,0,1,40][Math.floor(round/2)]
const t0=performance.now();const timing=[]
const submit=async p=>{const t=performance.now();const {x,y}=coords.get(p);await p.mouse.click(x,y);timing.push({page:p===a?'A':'B',start_ms:t-t0,end_ms:performance.now()-t0})}
const first=submit(order[0]);if(gap)await wait(a,gap);const second=submit(order[1]);await Promise.all([first,second]);log('clicks',{id:n,gap,timing,coordinates:Array.from(coords.values())})
await Promise.all([a,b].map(p=>dlg(p).waitFor({state:'hidden'})))
await wait(c,210);await Promise.all(pages.map((p,i)=>snapshot(p,n+'-after-'+'ABC'[i])))
const tx=await exports3(pages,views,n+'-closed',ws=>ws.history[2]?.[3].start===when?[left,right]:[right,left])
await undo(c);await exports3(pages,views,n+'-undo1',[...tx,'undo'])
if(await btn(b,'Undo last change').isEnabled()){
await undo(b);await exports3(pages,views,n+'-undo2',[...tx,'undo','undo'])}
}])}
await allchecks(via,cases,1)
})

