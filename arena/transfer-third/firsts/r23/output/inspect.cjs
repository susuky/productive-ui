const {run,receive,shot,fs}=require('./harness.cjs')
const {AxeBuilder}=require('@axe-core/playwright')
const {auditInterface}=require('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs')
const stage=process.argv[2]||'first'
run(async({page})=>{
 let items={}
 for(const [w,h] of [[320,568],[390,844],[1280,720],[960,680]]){
  let p=await page(w,h)
  async function inspect(kind){
   const name=stage+'-'+kind+'-'+w
   await shot(p,name)
   let metrics=await p.evaluate(()=>({dims:[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight],details:Object.fromEntries(['#room','#note','#save','#next','#floor','#list','.pick:last-child'].map(s=>{
     const r=document.querySelector(s).getBoundingClientRect()
     return [s,[r.top,r.bottom,r.width]]
   }))}))
   let audit=await p.evaluate(auditInterface)
   const ax=kind.startsWith('large')?[]:(await new AxeBuilder({page:p}).analyze()).violations.map(({id,nodes})=>({id,nodes:nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))
   items[name]={metrics,audit,ax}
   console.log(name,metrics.dims,metrics.details['#save'],'audit',audit.findings.length,audit.findings.slice(0,2),'axe',ax.map(n=>[n.id,n.nodes.length]),ax[0]?.nodes[0]||'')
  }
  await inspect('cold')
  await receive(p)
  await inspect('import')
  if(w===320||w===1280){
   for (const scale of [2,{factor:2,includeRoot:false}]){
    const report=await p.evaluate(enlargeText,scale)
    fs.writeFileSync('output/'+stage+'-scale-'+w+(scale===2?'root':'fixed')+'.json',JSON.stringify(report,null,2))
    await inspect(scale===2?'large':'large-fixed')
    await p.evaluate(restoreText)
   }
  }
  await p.context().close()
 }
 fs.writeFileSync('output/'+stage+'-inspect.json',JSON.stringify(items,null,2))
})
