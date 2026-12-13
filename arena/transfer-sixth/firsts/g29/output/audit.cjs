const run=require('./harness.cjs')
const AxeBuilder=require('@axe-core/playwright').default
const fs=require('fs')
const number=process.argv[2]||'1'
run(async({app,swap})=>{
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
  for(const [w,h] of [[320,480],[390,640],[1440,900]]){
    const a=await app(w,h)
    async function audit(name){
      const read=await a.p.evaluate(auditInterface)
      const {violations}=await new AxeBuilder({page:a.p}).analyze()
      const results={...read,violations}
      fs.writeFileSync('output/audit-'+number+'-'+w+'-'+name+'.json',JSON.stringify(results,null,2))
      console.log(w,name,read.observed,'art type',read.findings.filter(s=>s.kind==='svg-text').length,'other',read.findings.filter(s=>s.kind!=='svg-text'),'axe',violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' ')).join(',')]))
    }
    await audit('initial')
    await a.click('[data-id=studio-21]')
    await a.loc('[name=x]').fill('92')
    await a.loc('[name=x]').press('Enter')
    await audit('overlap')
    if(a.mobile){
      await a.click('#choose')
      await audit('inventory')
      await a.click('#close-list')
      await a.click('#mode')
      await audit('text')
    }
    await a.click('summary')
    await audit('menu')
    await a.ctx.close()
    // Scale on a separate served test copy. All queries against the product DOM are read-only.
    const base=await app(w,h)
    const fonts=await base.p.evaluate(()=>Array.from(document.querySelectorAll('*'),el=>{
      const parts=[]
      for(let e=el;e&&e.parentElement;e=e.parentElement) {
        const order=Array.from(e.parentElement.children).filter(c=>c.tagName===e.tagName).indexOf(e)+1
        parts.unshift(e.localName+':nth-of-type('+order+')')
      }
      const {fontSize,lineHeight}=getComputedStyle(el)
      const css='font-size:'+(2*parseFloat(fontSize))+'px!important;'+(lineHeight.endsWith('px')?'line-height:'+(2*parseFloat(lineHeight))+'px!important;':'')
      return ['html',...parts].join(' > ')+'{'+css+'}'
    }))
    await base.ctx.close()
    const root='output/type-test'
    fs.mkdirSync(root,{recursive:true})
    for(const f of ['app.js','index.html','sample.json'])fs.copyFileSync('site/'+f,root+'/'+f)
    for(const mode of ['all','fixed']){
      fs.writeFileSync(root+'/style.css',fs.readFileSync('site/style.css','utf8')+'\n'+fonts.slice(mode==='all'?0:1).join('\n'))
      swap(root)
      const t=await app(w,h)
      const read=await t.p.evaluate(auditInterface)
      const stats=await t.p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,getComputedStyle(document.documentElement).fontSize,getComputedStyle(document.body).fontSize])
      console.log('zoom',w,mode,stats,read.findings.filter(s=>s.kind!=='svg-text'))
      await t.snap('enlarged-'+number+'-'+mode+'-'+w)
      await t.ctx.close()
      swap('site')
    }
    for(const f of ['app.js','index.html','sample.json','style.css'])fs.unlinkSync(root+'/'+f)
    fs.rmdirSync(root)
  }
})
