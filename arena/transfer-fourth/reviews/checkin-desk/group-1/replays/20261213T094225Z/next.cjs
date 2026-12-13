const {Work,names,sizes,fs}=require('./workflow.cjs');
module.exports=async function(sessions,fresh){
 const go=async (u,what,tag)=>{
 try{const result=await what(u);console.log(tag,u.a,u.s,'done',result);return result}
 catch(e){await u.error(e);console.log('failed in',tag,u.a,u.s,e.stack)}
 finally{await u.p.context().close()}
 };
 const open=async(a,s,where)=>new Work(await fresh(a,s),a,s,where);
 for(const a of names){
 const cur=sessions.filter(u=>u.a===a&&u.ready);
 const files=await Promise.all(cur.map(u=>go(u,t=>t.mob?t.mobileFromActive():t.desktopFromActive(),'continue')));
 const file=files[0];if(!file)continue;
 const root='transfer/'+a+'/';
 const originals=go(await open('original',0,root+'original-9'),u=>u.originalHandoff(file),'original');
 const returned=await Promise.all(sizes.slice(1).map(async (v,i)=>go(await open(a,i+1,root+v.join('x')),u=>u.receivePhone(file),'receive')));
 await originals;
 const ret=returned.filter(Boolean).at(-1);if(ret)for(const version of [a,'original'])await go(await open(version,0,root+'back-'+version),u=>u.returnDesk(ret),'back')
 }
}
