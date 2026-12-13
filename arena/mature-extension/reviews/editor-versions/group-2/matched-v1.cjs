const {main,fresh,aliases,V,write,json,fs,D}=require('./base.cjs');
async function panel(s) {
 if(!await s.btn('Close versions').isVisible()) await s.act(s.btn(/^Versions\b/));
}
async function load(s,file='../../review-fixture.json',cancel=false){
 await panel(s);
 await s.choose(s.btn(s.a==='X04'?'Open JSON':'Import JSON'),file);
 s.log('confirmation',(await s.roles()).split('- dialog').at(-1).slice(0,590));
 await s.act(s.btn(cancel?'Cancel':/^Replace/))
}
async function inspect(s,kind,save=true){
 if(save)await s.shot(kind);
 const r=await s.roles();write(s.dir+'/'+kind+'.txt',r);
 s.log(kind,[await s.p.title(),await s.desc(),await s.buttons()]);
 return r
}
async function compare(s,index=0){
 const r=await s.roles();const rows=r.split('\n').filter(x=>x.includes(D.sameName));
 s.log('opened',rows);
 const choices=s.p.getByRole('button',{name:new RegExp(D.sameName)});
 if(await choices.count()===2){
   const names=await choices.evaluateAll(ns=>ns.map(n=>n.innerText));
   const chosen=names.findIndex(n=>index===0?/(^|\D)1(\D|$)|Harbor/.test(n):/(^|\D)2(\D|$)|Boardwalk/.test(n));
   if(chosen!==-1){await s.act(choices.nth(chosen));return}
 }
 throw Error('Check visible names and choices')
}
async function matched(a,idx,root='matched'){
 const dim=V[idx],dir=root+'/'+a+'/'+dim.join('x');
 let s=await fresh(a,dim,dir+'/open');
 try{await s.choose(s.btn('Open from Disk'),'../../original/announcement.md');await inspect(s,'initial');if(!(await s.p.title()).includes('North Quay'))console.log('initial title',a,idx,await s.p.title())}
 catch(e){console.log('initial error',a,idx,e.message);await inspect(s,'initial-failure')}
 await s.close();
 s=await fresh(a,dim,dir+'/import');
 try{
 await load(s);await inspect(s,'received-first');
 await panel(s);
 const r=await inspect(s,'choosing',false);if(idx===0||idx===4) console.log(a,idx,r.split('\n').filter(x=>/button|編輯|compare|option|radio/i.test(x)).slice(-14).join('\n'));
 await compare(s);await inspect(s,'active')
 }catch(e){s.log('first-error',e.message);console.log(a,idx,e.message);await inspect(s,'first-error')}
 await s.close()
}
module.exports={panel,load,inspect,compare,matched};
if(require.main===module)main(async()=>{for(let i of process.argv.slice(2).map(Number)){for(let a of aliases){await matched(a,i)}}})
