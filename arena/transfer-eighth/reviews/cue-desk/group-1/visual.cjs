const {out,fixture,main,vps,file}=require('./common.cjs');
const a=process.argv[2],app=require('./'+a+'.cjs');
main(async session=>{await Promise.all(vps.map(async(vp,index)=>{
 if(process.argv.length>3&&!process.argv.slice(3).includes(String(index)))return;
 const dir=out+'/visual/'+a+'/'+vp.join('x'),log=[];
 let s=await session(a,vp,dir,'source',log),u=app(s);
 let snap={alias:a,input:fixture,...await s.meta(),start:new Date().toISOString(),steps:[]};
 let step=1,n=0;
 const capture=async()=>{
  await s.wait(4600);let screenshot='step-'+step+'.png';
  await s.shot(screenshot);const observed=(await s.body()).slice(0,540);
  snap.steps.push({step,status:'observed',actions:log.slice(n),screenshot,settledMs:4700,observed,viewport:await s.meta()});n=log.length;
  file(dir+'/observed.json',snap); console.log(a,vp[0],step,observed.replace(/\s+/g,' ').slice(0,210));step++;
 };
 try{
 await u.importFile(fixture);await capture();
 await u.go();await u.go();await capture();
 await u.edit('C-006',{Trigger:'Door closes — after 2 beats',Action:'Side light to 47%'});await u.move8();await u.next6();await capture();
 await u.go(); const download=await u.download('json','handoff.json');await s.close();log.push('fresh receiving context');s=await session(a,vp,dir,'receiver',log);u=app(s);
 await u.importFile(download);await s.wait(2900);await u.go();await capture();
 }catch(e){
 let reason=e.message.slice(0,670);console.log(a,vp[0],step,reason,(await s.aria()).slice(-960));
 await s.shot('first-blocked',3500);
 snap.steps.push({step,status:'blocked',actions:log.slice(n),screenshot:'first-blocked.png',reason,viewport:await s.meta()});
 for(let k=step+1;k<=4;k++)snap.steps.push({step:k,status:'unobserved',actions:[],screenshot:null,reason:'blocked at step '+step});
 }finally{snap.end=new Date().toISOString();file(dir+'/observed.json',snap);await s.close()}
}))});

