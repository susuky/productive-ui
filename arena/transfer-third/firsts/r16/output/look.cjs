const fs=require('node:fs')
const {run}=require('./serve.cjs')
const {AxeBuilder}=require('@axe-core/playwright')
const {auditInterface}=require('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs')
const dir='output/'+process.argv[2]
fs.mkdirSync(dir,{recursive:true})
run(async(b,url)=>{
 const errors=[],results=[]
 for(const [width,height] of [[1366,820],[320,568],[390,680],[820,690]]) {
  const c=await b.newContext({viewport:{width,height},hasTouch:width<800}),p=await c.newPage()
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(2500)
  await p.goto(url)
  const snap=async(tag,axe=true)=>{
   const name=width+'-'+tag
   await p.screenshot({path:dir+'/'+name+'.png'})
   const audit=await p.evaluate(auditInterface)
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])})):[]
   console.log(name,'issues',audit.findings.length,[...new Set(audit.findings.map(x=>x.rule))],'axe',violations.map(v=>v.id))
   results.push({name,audit,violations})
  }
  await snap('first',width!==820)
  await p.locator('[data-do=sample]').click()
  await snap('plan')
  if(width===320||width===1366){
    for(const mode of [2,{factor:2,includeRoot:false}]) {
      const measure=await p.evaluate(enlargeText,mode)
      results.push({mode,measure})
      await snap(mode===2?'double':'fixed',false)
      await p.evaluate(restoreText)
    }
    await p.locator('[data-do=pick]').first().click()
    await snap('picker')
  }
  await c.close()
 }
 fs.writeFileSync(dir+'/review.json',JSON.stringify({results,errors},null,2))
 console.log(errors)
})
