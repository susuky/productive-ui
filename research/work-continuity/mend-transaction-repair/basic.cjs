const {run,snapshot,shot,write,btn,log,dest,rev,assert,hold,temp,final,spaced,time,dlg,start,field,note,details,openS,openN,wait,press,xS,xN,saveS,saveN,discard,undo,expand,edit,jot,files,download,loadFile,record,shared,expected,check,verify,reload,checkS,checkN,allchecks}=require('./helpers.cjs')
run(async via=>{
const ctx=await via.context(),p=await via.page(ctx)
await snapshot(p,'desktop-initial')
const base=await download(p,'baseline'),original=base.sessions[3].notes
check('seed',[base.sessions.length,base.history.map(a=>a.length),base.sessionDrafts,base.noteDrafts],[6,[6],[],[]])
await jot(p,hold);await snapshot(p,'pencil');await xN(p)
await verify(p,'pencil-only',base,[],undefined,hold)
await edit(p,time);await snapshot(p,'time');await xS(p)
await snapshot(p,'both-closed');await verify(p,'both',base,[],{start:time},hold)
await reload(p);await checkN(p,'reopen-both',hold);await xN(p)
await checkS(p,'reopen-both',time,original)
await field(p).fill(temp);await snapshot(p,'typed-temp');await xS(p)
await verify(p,'handover',base,[],{start:time,notes:temp},hold)
await ctx.close()
const cases=[]
for(const first of ['note','session'])for(const action of ['save','discard'])for(const second of ['save','discard']){
const id=[first,action,'then',second].join('-')
cases.push([id,async(p,n)=>{await loadFile(p,'handover',id==='session-save-then-save'?n:undefined)
check(n+'-before',await download(p,n+'-initial'),{...expected(base,[],{start:time,notes:temp},hold),view:base.view})
const tx=[];let s={start:time,notes:temp},nd=hold
for(const [j,a] of [action,second].entries()){const isNote=(first==='note')===(j===0)
if(isNote){await checkN(p,n,nd);nd=undefined;if(a==='save'){await saveN(p);tx.push({notes:hold})}else await discard(p)}
else {await checkS(p,n,time,temp);s=undefined;if(a==='save'){await saveS(p);tx.push({start:time,notes:temp})}else await discard(p)}
await reload(p);await verify(p,n+'-after-'+(j+1),base,tx,s,nd)}
for(let j=0;j<=tx.length;j++){await undo(p);await verify(p,n+'-undo-'+(j+1),base,[...tx,...Array(j+1).fill('undo')])}
}])}
cases.push(['revert-to-original',async(p,n)=>{await loadFile(p,'both');await checkS(p,n,time,original);await field(p).fill(temp);await field(p).fill(original);await xS(p);await verify(p,n+'-closed',base,[],{start:time},hold);await edit(p);await saveS(p);await verify(p,n+'-saved',base,[{start:time}],undefined,hold);await checkN(p,n,hold);await discard(p);await verify(p,n+'-discarded',base,[{start:time}])}])
cases.push(['temp-direct-discard',async(p,n)=>{await loadFile(p,'both');await edit(p,undefined,temp);await discard(p);await verify(p,n+'-discarded',base,[],undefined,hold);await checkN(p,n,hold);await saveN(p);await verify(p,n+'-saved',base,[{notes:hold}])}])
for(const first of ['note','session'])cases.push(['same-'+first,async(p,n)=>{await loadFile(p,'both');await edit(p,undefined,hold)
if(first==='session'){await saveS(p);await verify(p,n+'-matched',base,[{start:time,notes:hold}]);await jot(p,final);await saveN(p);await reload(p);await checkN(p,n,final);await xN(p);await verify(p,n+'-final',base,[{start:time,notes:hold},{notes:final}])}
else {await xS(p);await jot(p);await saveN(p);await verify(p,n+'-matched',base,[{notes:hold}],{start:time});await jot(p,final);await saveN(p);await reload(p);await checkS(p,n,time,final);await saveS(p);await verify(p,n+'-final',base,[{notes:hold},{notes:final},{start:time}])}}])
cases.push(['whitespace',async(p,n)=>{await jot(p,spaced);await xN(p);await edit(p,time,'  TEMP \n班次\n  ');await xS(p);await verify(p,n+'-transfer',base,[],{start:time,notes:'  TEMP \n班次\n  '},spaced)
const c=await via.context();try{const q=await via.page(c);await loadFile(q,n+'-transfer');await checkN(q,n,spaced);await saveN(q);await verify(q,n+'-saved',base,[{notes:spaced}],{start:time,notes:'  TEMP \n班次\n  '});await checkS(q,n,time,'  TEMP \n班次\n  ');await saveS(q);await verify(q,n+'-saved-both',base,[{notes:spaced},{start:time,notes:'  TEMP \n班次\n  '}]);await undo(q);await verify(q,n+'-undo',base,[{notes:spaced}])}finally{await c.close()}}])
await allchecks(via,cases,3)
})

