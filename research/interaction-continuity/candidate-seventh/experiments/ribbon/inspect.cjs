const {open,snapshot,drag,chromium,path,fs}=require('./play.cjs')
const {AxeBuilder}=require('@axe-core/playwright')
const [mode,output]=process.argv.slice(2)
async function audit(browser,w,h){
 const dir=path.join(__dirname,output,'audit-'+w);fs.mkdirSync(dir,{recursive:true})
 const page=await open(browser,mode,'inline',w,h)
 const {auditInterface}=await import('../../candidate/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../../candidate/scripts/text-enlargement.mjs')
 const results={mode,w,h,steps:[],tokens:null,cost:null,errors:[]}
 try{
 const action=await drag(page,'a',32)
 await page.screenshot({path:path.join(dir,'active.png')})
 const axe=await new AxeBuilder({page}).analyze()
 results.violations=axe.violations.map(({id,nodes})=>[id,nodes.map(n=>n.target)])
 results.held=action.held.position
 for(const [name,factor] of [['actual',0],['200-percent',2],['fixed-root',{factor:2,includeRoot:false}]]){
  if(factor)await page.evaluate(enlargeText,factor)
  const step={name,state:await snapshot(page),report:await page.evaluate(auditInterface)}
  results.steps.push(step)
  await page.screenshot({path:path.join(dir,name+'.png'),fullPage:true})
  if(factor)await page.evaluate(restoreText)
 }
 }catch(e){results.errors.push(e.message)}
 finally{fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(results,null,1));await page.context().close()}
 console.log(w,'findings',JSON.stringify(results.steps.map(s=>[s.name,s.report.findings.length,s.state.position,s.state.controls])),JSON.stringify(results.violations),results.errors)
}
;(async()=>{const browser=await chromium.launch({args:['--disable-gpu']});try{for(const [w,h] of [[320,480],[390,640],[1280,800]])await audit(browser,w,h)}finally{await browser.close()}})()
