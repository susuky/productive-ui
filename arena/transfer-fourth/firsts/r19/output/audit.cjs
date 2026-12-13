const run=require('./run.cjs'), {AxeBuilder}=require('@axe-core/playwright'),fs=require('fs')
run(async({page})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs'), {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const prefix=process.argv[2]
 const p=await page()
 async function audit(s){
    let a=await p.evaluate(auditInterface)
    fs.writeFileSync('output/'+prefix+s+'-audit.json',JSON.stringify(a,null,2))
    console.log(s,JSON.stringify(a).slice(0,620))
    let axe=await new AxeBuilder({page:p}).analyze()
    fs.writeFileSync('output/'+prefix+s+'-axe.json',JSON.stringify(axe.violations,null,2))
    console.log(s,'axe',axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary]))
 }
 for(let [width,height] of [[1440,900],[390,844],[320,568]]) {
  await p.setViewportSize({width,height})
  await p.waitForTimeout(100)
  await audit(width)
  for(let includeRoot of [true,false]){
   const z=await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false})
   await p.waitForTimeout(100)
   console.log(width,'2xRoot',includeRoot,await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,...['header','#curve','#plot','#standards','#unknowns','.table-wrap','#unknowns .table-wrap'].map(s=>{const e=document.querySelector(s);return [e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]})]))
   await p.screenshot({path:'output/'+prefix+width+includeRoot+'.png',fullPage:true})
   await p.evaluate(restoreText)
  }
 }
 await p.setViewportSize({width:1280,height:768})
 await p.click('#selected button')
 await p.waitForTimeout(100)
 await p.screenshot({path:'output/'+prefix+'exclude.png',fullPage:true})
 await audit('exclude')
 await p.click('#unknowns .identity')
 await p.screenshot({path:'output/'+prefix+'unknown.png',fullPage:true})
 await audit('unknown')
 await p.click('#standards .measure')
 await audit('edit')
 await p.click('#dialog [data-action=cancel]')
 await p.click('#filemenu')
 await audit('menu')
})
