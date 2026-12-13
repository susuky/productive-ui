const {run}=require('./server.cjs')
const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const folder='output/'+(process.argv[2]||'first')
fs.mkdirSync(folder,{recursive:true})
run(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const [w,h] of [[320,480],[390,640],[1440,900]]){
 const p=await open(w,h)
 async function check(label){
 const base=folder+'/'+label+'-'+w
 const result=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
 const axe=(await new AxeBuilder({page:p}).analyze()).violations
 const summary=axe.map(x=>[x.id,x.nodes.length,x.nodes[0].target,x.nodes[0].failureSummary])
 console.log(w,label,JSON.stringify(summary),JSON.stringify(result).slice(0,310))
 fs.writeFileSync(base+'.json',JSON.stringify({result,axe},null,2))
 if(['home','edit','picker'].includes(label))for(const arg of [2,{factor:2,includeRoot:false}]){
 const obs=await p.evaluate(enlargeText,arg)
 const dim=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelector('#modal').clientWidth,document.querySelector('#modal').scrollWidth,Array.from(document.querySelectorAll('button,select,div,span,input')).filter(n=>n.clientWidth>0&&n.scrollWidth>n.clientWidth+2).slice(0,8).map(n=>[n.tagName,n.id||n.className,n.clientWidth,n.scrollWidth])])
 console.log('2x',JSON.stringify(dim))
 fs.writeFileSync(base+'-'+(arg===2?'root':'fixed')+'.json',JSON.stringify({obs,dim},null,2))
 await p.screenshot({path:base+'-'+(arg===2?'root':'fixed')+'.png'})
 await p.evaluate(restoreText)
 }
 }
 async function press(sel){if(w<500)await p.locator(sel).tap();else await p.locator(sel).press('Enter')}
 await check('home')
 for(const [id,label] of [['#edit-E50-S007','edit'],['#move-E50-S007','picker'],['#scratch-E50-S007','scratch'],['#seed','seed'],['#export','export']]){
 await press(id)
 await check(label)
 await press('.close')
 }
 await p.context().close()
 }
})
