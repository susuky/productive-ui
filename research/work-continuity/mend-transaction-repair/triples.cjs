const {run,snapshot,shot,write,btn,log,dest,rev,assert,hold,temp,final,spaced,time,dlg,start,field,note,details,openS,openN,wait,press,xS,xN,saveS,saveN,discard,undo,expand,edit,jot,files,download,loadFile,record,shared,expected,check,verify,reload,checkS,checkN,allchecks}=require('./helpers.cjs')
run(async via=>{
const ctx=await via.context(),p=await via.page(ctx),base=await download(p,'base');await ctx.close()
const cases=[]
async function setViews(a,b,c){await a.getByRole('combobox').selectOption({label:'Elliot Green'});await btn(b,/^Overlaps/).click();await c.getByRole('combobox').selectOption({label:'Priya Shah'});await wait(a)
const views=(await Promise.all([a,b,c].map(async p=>({volunteer:await p.getByRole('combobox').inputValue(),overlapsOnly:(await btn(p,/^Overlaps/).getAttribute('aria-pressed'))==='true',openNotes:[]}))))
return views}
async function exports3(pages,views,n,tx,s,nd){
await wait(pages[2],140)
const files=await Promise.all(pages.map((p,i)=>download(p,n+'-ABC'[0]+'ABC'[i])))
const target=expected(base,tx,s,nd)
for(const [i,w]of files.entries()){
check(n+'-state-'+'ABC'[i],shared(w),target)
check(n+'-view-'+'ABC'[i],w.view,views[i])
}
check(n+'-common',files.map(shared),[0,1,2].map(()=>shared(files[0])))}
async function two(b,reverse,n){
for(const value of ['HOLD','FINAL']){
if(reverse){await edit(b,undefined,value);await saveS(b)}
else{await jot(b,value);await saveN(b)}
await wait(b,85);log('remote-save',{id:n,value})}}
for(const [reverse,local,action]of [
[false,'HOLD','save'],[false,'HOLD','retime'],[false,'HOLD','escape'],[false,'HOLD','x'],
[true,'HOLD','save'],[true,'HOLD','escape'],[true,'HOLD','x'],
[false,spaced,'escape'],[true,spaced,'x'],[false,spaced,'save'],[true,spaced,'save']
]){const name=(reverse?'A-note-':'A-session-')+(local==='HOLD'?'matched-':'distinct-')+action
cases.push([name,async(a,n,ctx)=>{
const b=await via.page(ctx),c=await via.page(ctx),pages=[a,b,c],views=await setViews(a,b,c)
if(reverse)await jot(a,local);else await edit(a,time,local)
await wait(a,120)
await snapshot(a,n+'-before')
await two(b,reverse,n)
await wait(a,135)
const different=local!=='HOLD'
const text=different?local:final
check(n+'-live',(reverse?await note(a).inputValue():await field(a).inputValue()),text)
if(!reverse)check(n+'-live-time',await start(a).inputValue(),time)
await snapshot(a,n+'-live')
const tx=[{notes:'HOLD'},{notes:'FINAL'}]
let sd=reverse?undefined:{start:time,...(different?{notes:local}:{})},nd=reverse&&different?local:undefined
await verify(c,n+'-while-open',base,tx,sd,nd)
if(action==='retime')await start(a).fill('12:39')
if(action==='save'||action==='retime'){
if(reverse){await saveN(a);if(different)tx.push({notes:local})}
else{await saveS(a);tx.push({start:action==='retime'?'12:39':time,...(different?{notes:local}:{})})}
sd=undefined;nd=undefined
}else if(action==='escape')await a.keyboard.press('Escape');else await(reverse?xN(a):xS(a))
await dlg(a).waitFor({state:'hidden'})
await exports3(pages,views,n+'-closed',tx,sd,nd)
await snapshot(a,n+'-closed')
if(action==='escape'||action==='x'){if(reverse){await checkN(a,n,text);await xN(a)}else{await checkS(a,n,time,text);await xS(a)}}
for(let j=0;j<tx.length;j++){await undo(pages[(2+j)%3]);await exports3(pages,views,n+'-undo'+(j+1),[...tx,...Array(j+1).fill('undo')],sd,nd)}
}])}
await allchecks(via,cases,2)
})

