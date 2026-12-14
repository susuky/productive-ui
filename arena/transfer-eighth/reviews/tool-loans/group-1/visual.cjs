const {desk}=require('./desk.cjs'),{main,dims,sample,vp,write,fs}=require('./bench.cjs')
const [a,...widths]=process.argv.slice(2)
async function visit(env,wh){
 const dir='visual/'+a+'/'+wh.join('x'), d=desk(env,a,wh,dir)
 const log={alias:a,configuredViewport:{width:wh[0],height:wh[1]},steps:[],files:d.files,settlingMs:[14500,5100,6500,14500],startedAt:new Date().toISOString()}
 let start=0,step=1
 const out=()=>write(dir+'/observed.json',log)
 try{
 await d.start();Object.assign(log,await vp(d.p))
 for(step=1;step<=4;step++){
 if(step===1)await d.imp(sample)
 if(step===2){await d.newLoan();await d.member('M-001');await d.tool('T-002');await d.tool('T-003');await d.details('2026-12-21','Bench repair')}
 if(step===3){await d.commit();await d.ret('T-002');await d.search('M-001')}
 if(step===4){let f=await d.exp();await d.start();await d.imp(f);await d.ret('T-003')}
 await d.wait(log.settlingMs[step-1])
 const screenshot='step-'+step+'.png',snap=await d.snap()
 await d.shot(screenshot)
 console.log(a,wh[0],step,snap.text.slice(0,125).replace(/\s+/g,' '),snap.text.slice(-65).replace(/\s+/g,' '))
 log.steps.push({step,status:'observed',actions:d.actions.slice(start),screenshot,viewport:snap.viewport,visibleText:snap.text,observedAt:new Date().toISOString()});start=d.actions.length;out()
 }
 }catch(e){console.log(a,wh[0],step,String(e).slice(0,550));await d.debug();let screenshot='first-blocked.png';await d.shot(screenshot);log.steps.push({step,status:'blocked',actions:d.actions.slice(start),screenshot,reason:String(e),...await d.snap()});for(let i=step+1;i<=4;i++)log.steps.push({step:i,status:'blocked',actions:[],screenshot:null,reason:'Blocked after step '+step});out()}
 finally{await d.close()}
}
main(async(env)=>{await Promise.all(dims.filter(x=>!widths.length||widths.includes(String(x[0]))).map(x=>visit(env,x)))})
