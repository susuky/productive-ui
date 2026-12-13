const fs=require('node:fs')
const {default:AxeBuilder}=require('@axe-core/playwright')
const run=require('./serve.cjs')
const dir='output/'+process.argv[2]
fs.mkdirSync(dir,{recursive:true})
run(async(b,u)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const [width,height] of [[320,568],[390,664],[1220,728]]){
  const c=await b.newContext({viewport:{width,height}})
  const p=await c.newPage()
  p.setDefaultTimeout(3000)
  await p.goto(u+'/site/')
  const test=async (tag,axe=true)=>{
   const audit=await p.evaluate(auditInterface)
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[]
   fs.writeFileSync(dir+'/'+width+'-'+tag+'.json',JSON.stringify({audit,violations},null,2))
   console.log(width,tag,'audit',Object.entries(audit.findings.reduce((a,f)=>{a[f.rule]=(a[f.rule]||0)+1;return a},{})).map(e=>e.join(':')).join(' '),'axe',violations.map(v=>v.id+':'+v.nodes.length).join(' '))
  }
  await test('cold')
  await p.locator('#workspace-file').setInputFiles('output/first/desktop.work.json')
  await p.waitForTimeout(120)
  await test('active')
  if (width<800) {
   await p.locator('#show-list').click()
   await test('listing')
   await p.locator('#close-list').click()
  }
  for(const [name,options] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
   await p.evaluate(enlargeText,options)
   await p.screenshot({path:dir+'/'+name+'-'+width+'.png'})
   await test(name,false)
   await p.evaluate(restoreText)
  }
  await c.close()
 }
})
