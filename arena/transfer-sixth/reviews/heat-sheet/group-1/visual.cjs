const {chromium,base,dest,aliases,sizes,wait,write,fs,path,session}=require('./common.cjs')
const ui=require('./ui.cjs')
async function inspect(b,a,v,suffix){
 const log=[],out=path.join(dest,suffix,a,v.join('x')),start=async tag=>ui(await session(b,a,v,out,log,tag))
 let x=await start('visual-sender')
 try{
  await x.snap('01-meet')
  await x.edit('S007');await x.type('00:31.86')
  await x.snap('02-pending-time')
  await x.save();await x.edit('S001');await x.scratch()
  await x.swap();await x.undo();await x.swap()
  await x.event(100);await x.edit('S001');await x.type('01:12.31');await x.save();await x.event(50)
  await x.snap('03-current-work')
  const file=await x.exportFile('json','meet')
  await x.context.close()
  x=await start('visual-receiver')
  await x.receive(file);await x.edit('S003')
  await x.snap('04-receiver')
  console.log('observed',a,v,log.filter(t=>t.type==='screenshot').map(t=>[t.viewport.innerWidth,t.viewport.innerHeight,t.viewport.visualViewport.scale,t.viewport.scrollWidth].join('/')).join(' '))
 }catch(e){x.record('first-blocked',{error:e.stack});await x.snap('first-blocked');console.log(a,v,e.stack,(await x.page.locator('body').innerText()).slice(-500))}
 finally{await x.context.close()}
}
;(async()=>{
 const browser=await chromium.launch({headless:true})
 try{for(const a of aliases.filter(a=>!process.argv[3]||process.argv.slice(3).includes(a)))await Promise.all(sizes.map(v=>inspect(browser,a,v,process.argv[2]||'visual-live')))}
 finally{await browser.close()}
})()
