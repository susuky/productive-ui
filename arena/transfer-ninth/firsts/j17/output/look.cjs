const {run,original,size,shot,out,fs}=require('./work.cjs')
const AxeBuilder=require('@axe-core/playwright').default
const {auditInterface}=require('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs')
const prefix=process.argv[2]||'v1'
async function inspect(p,state,save=true,zoom=false) {
 const audit=await p.evaluate(auditInterface)
 const axe=await new AxeBuilder({page:p}).analyze()
 if(save)await shot(p,prefix+'-'+state)
 console.log(state,await size(p),JSON.stringify(audit.findings.slice(0,5)),audit.findings.length,'axe',axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' ')).slice(0,3)]))
 fs.writeFileSync(out(prefix+'-'+state+'.json'),JSON.stringify({audit,violations:axe.violations},null,2))
 if(zoom)for(let includeRoot of [true,false]){
  await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot})
  const results=await p.evaluate(auditInterface)
  const rects=await p.evaluate(()=>Object.fromEntries(['#catalog','#editor','#editArea','#target','footer','#rows'].map(s=>[s,document.querySelector(s).getBoundingClientRect().height])))
  console.log('200%',includeRoot,await size(p),rects,JSON.stringify(results.findings.slice(0,3)),results.findings.length)
  if(!includeRoot && save && prefix==='v1' && state==='320-edit')await shot(p,prefix+'-zoom')
  await p.evaluate(restoreText)
 }
}
run(async({base,page})=>{
 for(const width of [320,1440,390]){
  const p=await page(width)
  await p.goto(base)
  await p.waitForSelector('#rows button')
  await inspect(p,width+'-list',true,true)
  if(width===1440) await p.keyboard.press('Enter')
  else await p.tap('#review')
  await p.waitForSelector('#target')
  if(width===390) {await p.tap('#next');await p.tap('#next')}
  if(width===1440){await p.fill('#target','嗨，{name}！');await p.keyboard.press('Control+Enter')}
  await inspect(p,width+'-edit',true,true)
  if(width===320) {
    await p.tap('#back');await p.tap('#files')
    await inspect(p,width+'-menu',false)
    await p.tap('#help')
    await inspect(p,width+'-keys',false)
  }
  await p.context().close()
 }
})
