const {run,save,read,dst,sample}=require('./browser.cjs')
const fs=require('node:fs')
async function withUI(name,test){
 await run(async root=>{
  const now=()=>new Date().toISOString()
  const log={started:now(),browser:root.browser.version(),pages:root.pages,checks:[],errors:[]}
  const flush=()=>save(name+'-results.json',log)
  async function attempt(caseid,fn){
   try{console.log('RUN',caseid);await fn();console.log('OK',caseid)}
   catch(e){log.errors.push({caseid,detail:e.stack}); console.error(e.stack);process.exitCode=1}
   finally{flush()}
  }
  function check(id,ok,expected,actual,proof){
   log.checks.push({id,status:ok?'pass':'fail',expected,actual,proof});flush()
   if(!ok)console.log('FAIL',id,JSON.stringify(actual).slice(0,340))
  }
  async function start(...args){
   const x=await root.start(...args)
   const {p,w,h,at,wait,role,ctx,btn,key,snap}=x
   x.choose=async (el,file)=>{
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),at(el)])
    await picker.setFiles(file)
    await wait(360)
   }
   x.drag=async (from,to)=>{
    const [a,b]=from,[c,d]=to
    if(w<600){
     const cdp=await ctx.newCDPSession(p)
     const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,radiusX:2,radiusY:2,id:0}]})
     await touch('touchStart',a,b)
     for(let i=1;i<=8;i++)await touch('touchMove',a+(c-a)*i/8,b+(d-b)*i/8)
     await touch('touchEnd');await cdp.detach()
    }else{
     await p.mouse.move(a,b);await p.mouse.down();await p.mouse.move(c,d,{steps:8});await p.mouse.up()
    }
    await wait(170)
   }
   x.grid=async(from,to,drag=false)=>{
    const board=role('application','Cut and move grid')
    await board.scrollIntoViewIfNeeded()
    const rect=await board.boundingBox()
    const xy=([a,b])=>[rect.x+(a+1)*rect.width/13.75,rect.y+(b+1)*rect.height/10.75]
    if(drag)await x.drag(xy(from),xy(to))
    else for (const pos of [from,to]){if(w===1440)await p.mouse.click(...xy(pos));else await p.touchscreen.tap(...xy(pos));await wait(120)}
   }
   x.shot=async(label,full=false)=>{
    const d=await snap(label,full)
    check(label+'-fit',d.screen[2]<=w+1,[w,h],d.screen,[label+'.png',label+'.json'])
    return d
   }
   x.reopen=async(label,offline=false)=>{
    await wait(450)
    if(offline)await ctx.setOffline(true)
    await p.reload({waitUntil:'domcontentloaded',timeout:7500})
    await wait(350)
    const d=await x.shot(label)
    if(offline)await ctx.setOffline(false)
    return d
   }
   return x
  }
  try{await test({...root,attempt,check,start,log})}finally{log.ended=now();flush()}
 })
}
module.exports={withUI,save,read,dst,sample,fs}
