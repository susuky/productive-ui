const {play,products,viewports}=require('./common.cjs');
const {controls}=require('./ui.cjs');
const {receive}=require('./receive.cjs');
const {originalFile}=require('./files.cjs');
async function one(open,a,i){
 let vp=viewports[i],w=await controls(await open(a,vp,'fit-visit/'+a+'/'+vp.join('x')));
 const {btn,step,jump,toggle,snap,p,swipe,log}=w;
 try{
  await receive(w,originalFile('fixed/'+a+'/1440x900','work'));
  const visit=async tag=>{
   if(a==='V18')await jump('曲線');
   else {
    // Read the equation by swiping back from the table. Do not reposition after the equation comes into view.
    const eq=p.getByText(/y\s*=\s*0\.02/).first();
    for(let n=0;n<10;n++){
     let r=await eq.boundingBox({timeout:300}).catch(()=>null);
     if(r&&r.y>0&&r.y+r.height<vp[1])break;
     if(await p.evaluate(()=>scrollY===0))break;
     await swipe(false,n);
    }
   }
   await snap(tag);
  };
  if(a==='V36')await step(btn(/^復原 s3/).first(),'從量測摘要還原 s3');
  else if(a==='V18'){await jump('標準品');await w.edit('s3','0.70','restore')}
  else await step(btn(/還原.*s3/).first(),'列內還原 s3');
  await snap('restore-action');
  await jump('標準品');await toggle('納回 s5');await snap('include-action');
  await visit('allSix-equation');
  await jump('標準品');await toggle('再排除 s5');await snap('exclude-action');
  await visit('five-equation');
  console.log(a,i,'ok');
 }catch(e){log('error',{error:e.message});await snap('stopped');console.log(a,i,'stop',e.message.slice(0,260))}
 finally{await w.ctx.close()}
}
play(async open=>{for(const {alias:a} of products){if(process.env.ONLY&&process.env.ONLY!==a)continue;await Promise.all((process.argv.length>2?process.argv.slice(2).map(Number):[1,2,3,4]).map(i=>one(open,a,i)));}})
