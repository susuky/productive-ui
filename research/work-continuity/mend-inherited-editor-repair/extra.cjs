const {run,snapshot,shot,write,btn,log,dest,rev,assert,hold,temp,final,spaced,time,dlg,start,field,note,details,openS,openN,wait,press,xS,xN,saveS,saveN,discard,undo,expand,edit,jot,files,download,loadFile,record,shared,expected,check,verify,reload,checkS,checkN,allchecks}=require('./helpers.cjs')
run(async via=>{
const c=await via.context(),p=await via.page(c),base=await download(p,'base');await c.close()
const cases=[]
for(let i=0;i<7;i++)cases.push(['separate-'+(i+1),async(a,n,ctx)=>{
const b=await via.page(ctx),c=await via.page(ctx),pages=[a,b,c],when='12:38',text='LAMPS\n保存便箋 '+(i+1)
await edit(a,when)
await btn(b,/^Edit notes for Lamps/).click();await note(b).fill(text);await wait(c)
const ready=await download(c,n+'-ready')
check(n+'-drafts',[ready.sessionDrafts,ready.noteDrafts],[[['s4',{start:when}]],[['s5',text]]])
const targets=[btn(a,'Save'),btn(b,'Save note')]
const positions=await Promise.all(targets.map(t=>t.boundingBox()))
const clicks=positions.map(({x,y,width,height})=>[x+width/2,y+height/2])
await Promise.all(clicks.map(([x,y],j)=>pages[j].mouse.move(x,y)))
const t=performance.now();const submit=async j=>{log('clicked',{id:n,tab:j,xy:clicks[j],ms:performance.now()-t});await pages[j].mouse.click(...clicks[j])}
const k=i%2;const first=submit(k);if(i>=5)await wait(c,55);await Promise.all([first,submit(1-k)])
await Promise.all([a,b].map(p=>dlg(p).waitFor({state:'hidden'})))
await wait(c,250)
const files=await Promise.all(pages.map((p,j)=>download(p,n+'-closed-'+'ABC'[j])))
const target=structuredClone(base),order=files[0]?.history[2]?.[3]?.start===when?[3,4]:[4,3]
for(const id of order){target.history.push(structuredClone(target.sessions));if(id===3)target.sessions[3].start=when;else target.sessions[4].notes=text}
check(n+'-closed',files,[target,target,target])
await undo(c);await wait(a);target.sessions=target.history.pop()
check(n+'-undo',await download(a,n+'-undo-A'),target)
}])
cases.push(['no-local-time-change',async(a,n,ctx)=>{
const b=await via.page(ctx),c=await via.page(ctx)
await edit(a,undefined,'HOLD')
for(const text of ['HOLD','FINAL']){await jot(b,text);await saveN(b);await wait(c,175)}
const tx=[{notes:'HOLD'},{notes:final}]
await verify(c,n+'-before',base,tx);check(n+'-text',await field(a).inputValue(),final)
await snapshot(a,n+'-before')
await saveS(a);await wait(c);await verify(c,n+'-after',base,tx);await undo(b);await wait(c);await verify(c,n+'-undo',base,[tx[0]])
}])
await allchecks(via,cases,1)
})
