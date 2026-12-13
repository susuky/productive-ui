require('./tools.cjs')(async (browser,root,check,fs)=>{
 const {auditInterface} = await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText} = await import('../guide/scripts/text-enlargement.mjs')
 const {AxeBuilder}=require('@axe-core/playwright')
 const label=process.argv[2]||'first'
 const ctx=await browser.newContext({hasTouch:true,locale:'en-US'})
 const p=await ctx.newPage()
 p.setDefaultTimeout(2900)
 p.on('pageerror',e=>console.error(e))
 await p.goto(root+'site/')
 const results={}
 async function shot(name,axe=true){
  await p.waitForTimeout(230)
  await p.screenshot({path:label+'-'+name+'.png'})
  const audit=await p.evaluate(auditInterface)
  const ax=axe ? (await new AxeBuilder({page:p}).analyze()).violations:[]
  results[name]={audit,ax}
  fs.writeFileSync(label+'-audit.json',JSON.stringify(results,null,2))
  console.log(name,audit.findings.length,'audit',audit.findings.map(x=>x.kind||x.type).slice(0,4),'axe',ax.map(x=>x.id),await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.activeElement.id]))
 }
 for (const [width,height] of [[1200,880],[390,844],[320,568],[852,710]]){
   await p.setViewportSize({width,height})
   await p.reload()
   await p.evaluate(()=>window.scrollTo(0,0))
   await shot('list'+width)
   await p.locator('#review').tap()
   await p.keyboard.press('Enter')
   await shot('edit'+width)
   await p.keyboard.press('Escape')
   if(width===320){
     await p.locator('#files').tap()
     await shot('files')
     await p.keyboard.press('Escape')
     await p.locator('#explain').tap()
     await shot('help')
     await p.keyboard.press('Escape')
     for(const includeRoot of [true,false]){
       await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot})
       await shot('zoom'+includeRoot,false)
       await p.evaluate(restoreText)
       await p.locator('#entries button').nth(1).click()
       await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot})
       await shot('zoomEditor'+includeRoot,false)
       await p.evaluate(restoreText)
       await p.keyboard.press('Escape')
     }
   }
 }
})
