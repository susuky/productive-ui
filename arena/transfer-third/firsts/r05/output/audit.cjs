const fs=require('node:fs')
const AxeBuilder=require('@axe-core/playwright').default
const prefix=process.argv[2] || 'audit'
const write=(name,obj)=>fs.writeFileSync('output/'+prefix+'-'+name+'.json',JSON.stringify(obj,null,2))
require('./runner.cjs')(async (p,url,browser)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const ctx=await browser.newContext()
 const page=await ctx.newPage()
 await page.goto(url)
 page.setDefaultTimeout(2800)
 page.on('pageerror',e=>console.error(e.message))
 async function check(label,root='body'){
  await page.waitForTimeout(80)
  const a=await page.evaluate(auditInterface,{root})
  const b=await (new AxeBuilder({page})).include(root).analyze()
  const counts={}
  for(const f of a.findings)counts[f.rule]=(counts[f.rule]||0)+1
  console.log(label, 'interface',counts,'axe',b.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))
  write(label,{interface:a,axe:b.violations})
  await page.screenshot({path:'output/'+prefix+'-'+label+'.png'})
 }
 async function zoom(label){
  for(const [i,params] of [[0,2],[1,{factor:2,includeRoot:false}]]){
   const z=await page.evaluate(enlargeText,params)
   const info=await page.evaluate(()=>{
    const rect=sel=>{const el=document.querySelector(sel);if(!el)return null;const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height,el.scrollWidth,el.scrollHeight].map(Math.round)}
    return [document.documentElement.scrollWidth,...['.appbar','#editor','#inspector','#target','#note','#entries'].map(rect)]
   })
   console.log(label,i,JSON.stringify(info))
   write(label+'-zoom'+i,{z,info,audit:await page.evaluate(auditInterface)})
   await page.screenshot({path:'output/'+prefix+'-'+label+'-zoom'+i+'.png'})
   await page.evaluate(restoreText)
  }
 }
 await page.setViewportSize({width:1280,height:800})
 await check('start')
 await page.locator('#workFile').setInputFiles('output/trip1-desk.work.json')
 await check('desktop')
 await zoom('desktop')
 await page.setViewportSize({width:390,height:700})
 await page.locator('#locate').click()
 await check('phone')
 await page.setViewportSize({width:320,height:568})
 await page.locator('#locate').click()
 await check('small')
 await zoom('small')
 await page.locator('#showList').click()
 await check('list','dialog')
 await ctx.close()
})
