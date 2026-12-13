const fs=require('node:fs'),assert=require('node:assert/strict'),{launch,chromium,start}=require('./serve.cjs')
const dir='output/'+process.argv[2]
fs.mkdirSync(dir,{recursive:true})
const profile=fs.mkdtempSync(dir+'/profile-')
;(async()=>{
 let s,context
 const path=dir+'/work.json'
 try{
  s=await start()
  const addr=s.url+'index.html?f=offline'
  context=await chromium.launchPersistentContext(profile,{...launch,viewport:{width:1280,height:780}})
  let p=await context.newPage()
  p.setDefaultTimeout(4500)
  await p.goto(addr)
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}))})
  await p.locator('#workspace').setInputFiles('output/walk-one/work.json')
  await p.locator('.active input').fill('7')
  const cdp=await context.newCDPSession(p)
  const fonts={}
  await cdp.send('DOM.enable');await cdp.send('CSS.enable')
  const {root}=await cdp.send('DOM.getDocument')
  for(const selector of ['h1','.active .dish-title','.active input','.keys span','.names strong','.total b']) {
   const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector})
   const {fonts:used}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId})
   fonts[selector]=used
  }
  fs.writeFileSync(dir+'/fonts.json',JSON.stringify(fonts,null,2))
  await cdp.send('Network.clearBrowserCache')
  await context.close();context=null
  await s.stop();s=null
  console.log('PASS ordinary HTTP cache cleared, browser closed, server stopped')
  context=await chromium.launchPersistentContext(profile,{...launch,offline:true,viewport:{width:320,height:568},hasTouch:true})
  p=await context.newPage()
  p.setDefaultTimeout(4200)
  await p.goto(addr)
  assert.equal(await p.locator('.active input').inputValue(),'7')
  assert.equal(await p.locator('.active .dish-title').textContent(),'香菇豆腐蛋花湯')
  assert.equal(await p.locator('.paper').evaluate(el=>getComputedStyle(el).borderTopWidth),'4px')
  console.log('PASS reopened offline query path in a new process with complete assets at 320px, active recipe and quantity intact')
  await p.screenshot({path:dir+'/reopen.png'})
  await p.locator('.active [data-do=plus]').tap()
  await p.reload()
  assert.equal(await p.locator('.active input').inputValue(),'8')
  await p.locator('[data-do=work]').tap()
  const event=p.waitForEvent('download')
  await p.locator('[data-do=export]').tap()
  await (await event).saveAs(path)
  const work=JSON.parse(fs.readFileSync(path,'utf8'))
  assert.equal(work.plan[1].servings,8)
  assert.equal(work.recipes.length,4)
  assert.equal(work.active,'tofu-soup')
  console.log('PASS edited offline, reloaded, then exported actual JSON retaining all four recipes and soup at 8')
 }finally{
  if(context)await context.close()
  if(s)await s.stop()
  fs.rmSync(profile,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1})
