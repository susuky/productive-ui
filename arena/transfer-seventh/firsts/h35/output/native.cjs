const {run,assert,get,save}=require('./kit.cjs')
run(async newPage=>{
 for(const w of [320,390,1440]){
  const p=await newPage(w),click=selector=>p.locator(selector)[w<500?'tap':'click']()
  await click('.time')
  await p.waitForSelector('audio:visible')
  await p.screenshot({path:'output/native-'+w+'.png'})
  const r=p.locator('audio')
  await r[w<500?'tap':'click']({position:{x:24,y:26}})
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>.06)
  await r[w<500?'tap':'click']({position:{x:24,y:26}})
  assert((await r.evaluate(a=>a.paused)))
  if(w<500)await p.touchscreen.tap(12,12)
  else await p.keyboard.press('Escape')
  await p.waitForSelector('#recording',{state:'hidden'})
  console.log(w,'native audio play, pause, light-dismiss passed')
  await p.context().close()
 }
})
