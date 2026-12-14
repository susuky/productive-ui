const {main,ROOT,path,fs}=require('./lib.cjs')
const {drag}=require('./core.cjs')
main(process.argv[2]||'occluded',async t=>{
 const {open,upload,download,inspect,hit,edit,choose,q,alias,rec,act,mobile}=t
 await open();await upload(path.join(ROOT,'judging/label-project.json'))
 await choose('2027-05-10');await edit('x',15);await edit('y',15)
 await choose('2027-05-09')
 const snap=async n=>{await inspect(n,true);await download('#export',n+'.json')}
 await snap('fully-covered')
 const preview='#paper [data-id="ticket-b"]'
 await drag(t,preview,21,16);await snap('drag-after-list')
 await hit('#undo');await snap('drag-undone')
 await choose('2027-05-09');await edit('x',90);await snap('numeric-recovery')
 if(alias==='Y21'){
  await hit('#zoom-in');await inspect('zoom',true);await hit('#fit');await inspect('fit',true)
 }
 await open();await upload(path.join(ROOT,'judging/label-project.json'))
 await choose('2027-05-10')
 const s=await inspect('second-start',true)
 rec.inputScale=await q('#paper').evaluate(el=>el.getScreenCTM().a)
 const moveEvents=t.p.evaluate(()=>new Promise(resolve=>{
  const points=[]
  const add=e=>points.push({type:e.type,x:e.clientX,y:e.clientY,pointerType:e.pointerType})
  document.addEventListener('pointerdown',add,{once:true,capture:true})
  document.addEventListener('pointermove',add,true)
  document.addEventListener('pointerup',e=>{add(e);resolve(points)},{once:true,capture:true})
  setTimeout(()=>resolve(points),3000)
 }))
 await drag(t,preview,19,14);rec.moveEvents=await moveEvents;await snap('second-end')
 await hit('#undo');await inspect('second-undo',true)
})
