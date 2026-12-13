const run=require('./preview.cjs')
const prefix='output/'+(process.argv[2]||'scaled')
const fs=require('node:fs')
run(async(b,url)=>{
 const {enlargeText,restoreText,observeEnlargedText}=await import('../guide/scripts/text-enlargement.mjs')
 const p=await b.newPage()
 p.setDefaultTimeout(2200)
 await p.goto(url)
 const inspect=async(name)=>{
  const result=await p.evaluate(() => {
   const over=[...document.querySelectorAll('body *')].filter(e=>e.offsetWidth>0&&e.scrollWidth>e.clientWidth+4&&!e.matches('.sr,select,input,[hidden]')).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth])
   return {view:window.innerWidth,doc:document.documentElement.scrollWidth,over}
  })
  if(result.over.length||result.doc>result.view)console.log(name,JSON.stringify(result))
 }
 for(const w of [320,358,359,390,419,420,580,581,800,801,900,960,961,1350]){
  await p.setViewportSize({width:w,height:524})
  await inspect('home')
  await p.locator('[data-row="2"] .edit').click()
  await inspect('dialog')
  await p.locator('#f-upper').fill('375')
  await p.setViewportSize({width:w<800?880:320,height:525})
  if(await p.locator('#f-upper').inputValue()!=='375')throw Error('state lost')
  await inspect('resize')
  await p.keyboard.press('Escape')
 }
 for(const width of [320,390,1340]){
  await p.setViewportSize({width,height:width<500?524:800})
  for (const includeRoot of [true,false]){
   const label=prefix+width+(includeRoot?'root':'fixed')
   await p.evaluate(enlargeText,{factor:2,includeRoot})
   await p.evaluate(()=>scrollTo(0,0))
   await inspect(label)
   await p.screenshot({path:label+'home.png'})
   await p.locator('[data-row="1"] .edit').click()
   const seen=await p.evaluate(observeEnlargedText,'edit')
   fs.writeFileSync(label+'rerender.json',JSON.stringify(seen))
   await p.evaluate(restoreText)
   await p.evaluate(enlargeText,{factor:2,includeRoot})
   await p.locator('#f-lower').fill('-0.048')
   await inspect(label+'edit')
   await p.screenshot({path:label+'edit.png'})
   await p.locator('#ok').click()
   if(await p.locator('#dialog').isVisible())throw Error('apply failed')
   await p.evaluate(restoreText)
   await p.locator('#undo').click()
   console.log('pass',width,includeRoot)
  }
 }
})
