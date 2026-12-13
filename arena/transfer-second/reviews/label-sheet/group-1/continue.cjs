const{make,shot,names,ports,write}=require('./base.cjs');
const {shortEdit,btn,act,choose,set}=require('./operate.cjs');
const{download,transfer,reopen,correction}=require('./flow.cjs');
const stage=process.argv[2]||'continue';
make(async open=>{for(const a of names)for(const v of ports){
 const id=a+'-'+v.join('x');if(process.argv[3]&&!new RegExp(process.argv[3]).test(id))continue;
 const dir=stage+'/'+id;const s=await open(a,v);s.log=dir+'/route.json';
 try{
 await shortEdit(s,dir);await shot(s.p,dir+'/edited');await correction(s,dir);
 if(v[1]===480||!s.touch)await reopen(s,dir);
 await download(s,dir+'/both.json');await download(s,dir+'/front.svg',true);
 if(v[1]===480||!s.touch){
 const t=await open(a,[390,844]);t.log=dir+'/import-route.json';
 try{
 await transfer(t,dir+'/both.json');await shot(t.p,dir+'/import');await choose(t,/team B.*03-21/);await shot(t.p,dir+'/team');await act(t,btn(t.p,/^Spare/));await shot(t.p,dir+'/spare');await download(t,dir+'/spare.svg',true);
 }catch(e){write(dir+'/import-error.txt',e.stack);await shot(t.p,dir+'/import-failure');console.log(id,'import',e.message.slice(0,200))}
 finally{await t.ctx.close()}}
 console.log(id,'done')
 }catch(e){console.log(id,e.message.slice(0,200));write(dir+'/issue.txt',e.stack);await shot(s.p,dir+'/failure')}
 finally{await s.ctx.close()}
}})
