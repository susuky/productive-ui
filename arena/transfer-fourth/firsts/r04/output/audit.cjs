const fs=require('fs'),{AxeBuilder}=require('@axe-core/playwright')
const prefix='output/'+(process.argv[2]||'base')
require('./serve.cjs')(async(browser,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const ctx=await browser.newContext()
 const p=await ctx.newPage()
 await p.goto(url)
 await p.waitForSelector('#drawing svg')
 const audit=async tag=>{
  const report=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
  const axe=await new AxeBuilder({page:p}).analyze()
  fs.writeFileSync(prefix+tag+'.json',JSON.stringify({report,axe}))
  console.log(tag, 'audit',report.findings?.length,JSON.stringify(report.findings?.slice(0,2)).slice(0,700),'axe',JSON.stringify(axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target])), 'incomplete',axe.incomplete.map(v=>v.id).join(','))
 }
 for(const width of [1360,320]){
  await p.setViewportSize({width,height:width===320?580:820})
  await audit('regular'+width)
  await p.locator('#standards-2 .response').click()
  await p.fill('#value','!');await p.keyboard.press('Enter')
  await audit('editor'+width)
  await p.keyboard.press('Escape')
  await p.click('#importBtn');await audit('import'+width)
  await p.screenshot({path:prefix+'imp'+width+'.png'})
  await p.keyboard.press('Escape')
  await p.evaluate(()=>window.scrollTo(0,0))
  for(const includeRoot of [true,false]){
    const name=prefix+'scale'+width+includeRoot
    const initial=await p.evaluate(enlargeText,{factor:2,includeRoot})
    await p.waitForTimeout(130)
    console.log(name,await p.evaluate(()=>[document.documentElement.scrollWidth,document.body.scrollHeight,...['html','body','h1','#toggle'].map(s=>getComputedStyle(document.querySelector(s)).fontSize)]))
    await p.screenshot({path:name+'.png',fullPage:true})
    await p.locator('#standards-2 .response').click()
    const after=await p.evaluate(observeEnlargedText,'editor')
    const current=await p.evaluate(enlargeText,{factor:2,includeRoot})
    await p.fill('#value','0.5345678901')
    await p.screenshot({path:name+'edit.png'})
    await p.click('#confirm')
    const rendered=await p.evaluate(observeEnlargedText,'saved')
    await p.evaluate(restoreText)
    await p.keyboard.press('Control+z')
    await p.evaluate(()=>window.scrollTo(0,0))
    fs.writeFileSync(name+'.json',JSON.stringify({initial,after,current,rendered}))
  }
 }
})

