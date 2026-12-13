const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {ops,aria,button,block}=require('./visual.cjs');
const {choose,dismiss,download}=require('./handoff.cjs');
const shortlist=s=>s.split('\n').filter(x=>/31\.95|36\.25|36\.15|01:14|100 m Freestyle.*pressed|draft|alert|[Ii]mport .*meet|JSON|invalid|error|read|couldn|unable|[Dd]ialog/i.test(x)).slice(-10).join('\n');
async function resume(stage,url,dir='work'){
 const {c,foreign}=stage;
 for(const a of aliases){let p=foreign[a],pre=dir+'/'+a;
 try{
 const {go,edit}=ops(p,a);
 await go(/^Import meet$/,p.getByRole('dialog'));await snap(p,pre+'-imported');
 await edit('S007','00:36.25');await snap(p,pre+'-continued');
 console.log(a,'correct',shortlist(await aria(p)));
 await go(/^Undo/);await snap(p,pre+'-continuedUndo');
 await download(p,a,'json',pre+'-continuedUndo');await dismiss(p);
 await go(/100 m Freestyle/);await snap(p,pre+'-imported100');
 await edit('S005','01:14.21',false);await snap(p,pre+'-draft');
 await p.waitForTimeout(450);const ctx=p.context();await p.close();p=foreign[a]=await open(c,url,a,sizes[0],ctx);
 await snap(p,pre+'-draftReopen');console.log(a,'reopen',shortlist(await aria(p)));
 if(!(await p.getByRole('textbox').count())){let sel=a==='Q20'?/^Emma Chen/:a==='Q23'?/^Edit heat.*S005/:/^Edit seed.*S005/;await ops(p,a).go(sel);await snap(p,pre+'-draftSelect');console.log(a,'select',shortlist(await aria(p)))}
 }catch(e){console.log(a,'resume',e.message,block(await aria(p)));txt(pre+'-resume-error.log',e.stack)}
 }
}
async function raw(b,url,dir='work'){
 for(const a of aliases)for(const f of ['entries.csv','meet.json']){
 let p=await open(b,url,a),pre=dir+'/'+a+'-raw-'+f;try{
 await choose(p,a,orig(f));await snap(p,pre);console.log(a,f,(await aria(p)).split('\n').slice(-10).join('\n'))
 }catch(e){console.log(a,f,e.message);txt(pre+'-error.log',e.stack)}finally{await p.context().close()}
 }
}
module.exports={raw,resume};