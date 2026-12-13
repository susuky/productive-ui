const run=require('./session.cjs')
const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const tag=process.argv[2] || 'v1'
const save=(name,contents)=>fs.writeFileSync('output/'+tag+'-'+name+'.json', JSON.stringify(contents))
run(async(browser,site)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for (const width of [320,390,1280]) {
  const context=await browser.newContext({viewport:{width,height:width===320?568:width===390?740:860},hasTouch:width<=390})
  const p=await context.newPage()
  p.setDefaultTimeout(3000)
  p.on('pageerror',e=>console.error(e))
  await p.goto(site)
  const activate=async s=>p.locator(s)[width<500?'tap':'click']()
  async function audit(kind){
   const name=width+'-'+kind
   const rendered=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
   const axe=await new AxeBuilder({page:p}).analyze()
   save(name+'-audit',{rendered,axe})
   console.log(name,'render',rendered.findings?.length,rendered.findings?.slice(0,2),'axe',axe.violations.map(x=>[x.id,x.nodes.length,x.nodes[0].target.join(' ')]),'incomplete',axe.incomplete.map(x=>x.id))
  }
  async function scale(kind,opt) {
   const name=width+'-'+kind
   const record=await p.evaluate(enlargeText,opt)
   const info=await p.evaluate(()=>({
    viewport:[innerWidth,innerHeight], root:getComputedStyle(document.documentElement).fontSize, body:getComputedStyle(document.body).fontSize,
    title:getComputedStyle(document.querySelector('h1')).fontSize, input:getComputedStyle(document.getElementById('total')).fontSize,
    overflow:[...document.querySelectorAll('body,main,.tools,button,input,select,td,th,dialog,form,textarea,.ledger,.quantity,.perDay')].filter(e=>e.clientWidth>0&&e.clientWidth+1<e.scrollWidth).map(e=>[e.id||e.className||e.nodeName,e.clientWidth,e.scrollWidth]).slice(0,10)
   }))
   await p.screenshot({path:'output/'+tag+'-'+name+'.jpg',quality:72})
   console.log(name,JSON.stringify(info))
   const after=await p.evaluate(observeEnlargedText,kind)
   save(name,{info,record,after})
   await p.evaluate(restoreText)
  }
  await audit('home')
  await scale('root',2)
  await scale('fixed',{factor:2,includeRoot:false})
  await scale('direct',{factor:2,directText:true})
  await activate('.high .editButton')
  await audit('editor')
  await scale('edit-root',2)
  await scale('edit-fixed',{factor:2,includeRoot:false})
  await scale('edit-direct',{factor:2,directText:true})
  await p.fill('#at','2026-05-08T07:30')
  await activate('#entry .primary')
  await audit('error')
  await context.close()
 }
})
