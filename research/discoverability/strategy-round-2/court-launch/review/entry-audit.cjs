const {withSite,write,aliases,comparison}=require('./browser.cjs')
const fs=require('node:fs')
const out=process.argv[2]||'entry-replay'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 for(const alias of aliases)await withSite(alias,async({visit,entry,base})=>{
  const result={alias,entry,links:[],layout:[],docLinks:[],downloads:[]}
  const page=await visit(320,568);await page.locator('#match').waitFor({state:'visible'})
  const browser=page.context().browser()
  const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:568},isMobile:true,hasTouch:true})
  const p=await ctx.newPage();await p.goto(base+entry);result.nojs=await p.locator('body').innerText()
  await p.screenshot({path:out+'/'+alias+'-nojs.png',fullPage:true});await ctx.close()
  for (const [width,height] of comparison.viewports){
   const a=await visit(width,height);await a.locator('#match').waitFor({state:'visible'});await a.evaluate(()=>document.fonts.ready)
   result.layout.push(await a.evaluate(()=>({view:[innerWidth,innerHeight],scroll:document.documentElement.scrollWidth,rects:[...document.querySelectorAll('.board,#try,#practice,button.point')].map(e=>[e.id||e.className,e.offsetWidth,e.offsetHeight,e.getBoundingClientRect().top,e.getBoundingClientRect().bottom])})));await a.context().close()
  }
  if(alias==='U01')await page.locator('summary').tap()
  result.title=await page.title()
  result.canonical=await page.locator('link[rel=canonical]').getAttribute('href').catch(()=>null)
  const list=await page.locator('a').evaluateAll(as=>as.map(a=>({label:a.innerText,href:a.href,attr:a.getAttribute('href'),download:a.hasAttribute('download')})))
  for(const l of list){
   if(l.href.startsWith(base+'/')){
    const resp=await page.request.get(l.href);l.status=resp.status();l.href=l.href.slice(base.length)
    if(l.download){
     const wait=page.waitForEvent('download',{timeout:3500})
     await page.locator('a[href="'+l.attr+'"]').first().tap()
     const d=await wait;let filename=alias+'-'+d.suggestedFilename();await d.saveAs(out+'/'+filename)
     const saved=JSON.parse(fs.readFileSync(out+'/'+filename))
     result.downloads.push({filename,n:saved.points.length,first:saved.firstServer})
    }
   }
   result.links.push(l)
  }
  for(const doc of ['README.md','evidence.md','LICENSE','match.json','score.js','font-license.txt']){
   const resp=await page.request.get(base+entry+doc);const body=await resp.text()
   const item={doc,status:resp.status(),line:body.split('\n').slice(0,3).join(' ').slice(0,130)}
   if(doc==='README.md'||doc==='evidence.md'){
    item.linked=[]
    for(const [_,target] of body.matchAll(/\]\(([^)]+)\)/g)){
      if(target.startsWith('http')||target.startsWith('#'))continue
      const x=new URL(target,base+entry);const r=await page.request.get(x.href);item.linked.push([target,r.status()])
    }
   }
   result.docLinks.push(item)
  }
  write(out+'/'+alias+'.json',result);console.log(alias,result.title,result.layout.map(e=>e.rects.filter(r=>r[0]==='try'||r[0]==='practice')),result.downloads,'noJS',result.nojs.length,'missing',result.docLinks.flatMap(e=>e.linked||[]).filter(t=>t[1]!==200))
 })
})().catch(e=>{console.error(e);process.exitCode=1})
