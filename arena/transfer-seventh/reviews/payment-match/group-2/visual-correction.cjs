const {P,R,read,write,join,now,aliases,sizes,run}=require('./client.cjs'),fs=require('node:fs')
const host=read(join(P,'host-visual/group-2.json')).products
const which=process.argv[3]||'visual'
run(async open=>{
for(const a of aliases)for(let [wi,size] of sizes.entries()){
 const [w,h]=size
 if(process.argv[4]&&!process.argv.slice(4).includes(a+'-'+w))continue
 const dir=join(R,which,a,size.join('x'));fs.mkdirSync(dir,{recursive:true})
 const o={alias:a,start:now(),actions:[],contexts:[],frames:[],browserErrors:[]}
 const actions=read(join(P,'host-visual',host.find(k=>k.alias===a).viewports[wi].record)).actions
 let s=await open(a,size,o), phase=1
 async function shot(step,ms){
  await s.p.waitForTimeout(ms)
  const file=step+'.png'
  await s.p.screenshot({path:join(dir,file)})
  o.frames.push({at:now(),step,file,waitMs:ms})
  write(join(dir,'record.json'),o)
 }
 let file=join(dir,'send.json')
 try{
 await shot(1,950)
 for(let act of actions){
  const t=act.target,b=act.box
  const action=async()=>{
   if(a==='W31'&&w===320&&phase===5&&t==='Files')await s.swipe(303,85,303,400)
   if(!b){s.log('keyboard.type',{text:act.value});await s.p.keyboard.type(act.value,{delay:30});return}
   if(a==='W31'&&w===320&&t==='Allocate'){
    await s.swipe(306,375,306,109)
    await s.p.getByText('Allocate',{exact:true}).first().tap()
    s.log('touchStart→touchEnd',{target:'Allocate (visible text)'})
    return
   }
   if(a==='W31'&&w===320&&t==='Choose receipt'&&phase===2){
    await s.swipe(303,85,303,400)
    await s.tap(158,243,t);return
   }
   if(a==='W28'&&phase===4&&['PAY-902','INV-2402'].includes(t)){
    const row=actions.find(j=>j.target===t).box
    await s.tap(row.x+row.width/2,row.y+row.height/2,t)
    return
   }
   if(a==='W28'&&phase===4&&w===320&&t==='Receipts'){await s.tap(80,78,t);return}
   await s.tap(b.x+b.width/2,b.y+b.height/2,t)
  }
  if(t==='save workspace JSON'){
    let [d]=await Promise.all([s.p.waitForEvent('download',{timeout:3000}),action()]);const out=phase===5?join(dir,'continued.json'):file
    s.log('download',{suggested:d.suggestedFilename(),out});await d.saveAs(out)
    if(phase===5)break
    await s.context.close()
    s=await open(a,size,o,'receiver');await s.p.waitForTimeout(850);continue
  }
  if(t==='open workspace JSON'){
    let [f]=await Promise.all([s.p.waitForEvent('filechooser',{timeout:3000}),action()])
    await f.setFiles(file);s.log('filechooser',{file});await s.p.waitForTimeout(400)
    continue
  }
  if(t==='Undo'){phase=4;await shot(4,4800)}
  await action()
  if(t==='Undo')await s.p.waitForTimeout(500)
  if(t==='Allocate'){phase=phase===4?5:2;await shot(phase,4500)}
  if(act.value==='Ari Lee'){phase=3;await shot(3,650)}
 }
 o.done=now()
 }catch(e){o.error=String(e);await shot('stopped-'+phase,350)}
 finally{write(join(dir,'record.json'),o);console.log(a,w,o.frames.map(v=>v.step),o.error||'');await s.context.close()}
}
})